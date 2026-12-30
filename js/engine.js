// Pluton Lunar Stacker on the web: what app/stacker.py does on the computer, done here in the browser. The page (Pluton's own
// stacker.js) asks for /api/stack/... as it does in Pluton; these answers come from the engine running as WebAssembly in
// workers (js/worker.js). Photos are read from the visitor's own disk and nothing is sent anywhere.
const GAP = 45 * 60 * 1000, MOST = 500;
const RAW = /\.(cr3|cr2|crw|dng|nef|nrw|arw|orf|rw2|pef|srw|3fr|iiq)$/i;
const KINDS = { tif: '.tif', dng: '.dng', plain: '_plain.tif', rawdng: '_untouched.dng', jpg: '.jpg' };
const PARAMS = new Set(['detail', 'fine', 'medium', 'large', 'noise', 'exposure', 'contrast', 'highlights', 'shadows', 'color', 'colorSmooth',
  'warmth', 'tint', 'even', 'glow', 'rotate', 'mirror', 'space', 'sky', 'single', 'plain', 'glowSize', 'glowHue', 'glowTint', 'glowRings', 'glowStreak',
  'hueShift', 'shadowHue', 'shadowTint', 'highHue', 'highTint', 'stars', 'starSeed', 'ringColor', 'streakAngle', 'starBright', 'starColor', 'edgeGlow',
  'edgeReach', 'edgeHue', 'edgeTint', 'rotateFine', 'orange', 'blue', 'darkSide', 'darkTint', 'darkTurn']);
const SHAPE = ['rotate', 'rotateFine', 'mirror', 'space'];
const MAP_URL = 'moonmap/lroc_color_poles_4k.tif', MAP_PATH = '/map/lroc_color_poles_4k.tif';
const SETTINGS = 'moonstack.settings';

class Stopped extends Error {}
class Bad extends Error {}

// ---------------------------------------------------------------- the Pluton Lunar Stacker app
// The downloadable app (moonapp/) serves these same files from the computer itself, with /native.json saying so (the
// website has none). Then each engine is a NativePort instead of a worker: the same jobs, sent to the app, which runs
// the real engine (pluton_moon) in a folder of its own. No browser memory limit, and every core.
const NATIVE = await (async () => {
  if (!/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) return null;
  try { const r = await fetch('native.json', { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j.app && j.key) return j; } } catch (e) { /* the website */ }
  return null;
})();
class NativePort {
  constructor() {
    this.id = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
    this.ctl = new AbortController(); this.onmessage = null; this.onerror = null;
    this.opened = this.ask('open');
  }
  ask(op, q = {}, body = null, signal = this.ctl.signal) {
    const u = new URL(`app/${op}`, location.href); u.searchParams.set('port', this.id); for (const [k, v] of Object.entries(q)) u.searchParams.set(k, v);
    return fetch(u, { method: 'POST', headers: { 'X-Moon-Key': NATIVE.key }, body, signal }).then(async (r) => {
      if (!r.ok) { let why = `The Pluton Lunar Stacker app said no (${r.status}).`; try { why = (await r.json()).error || why; } catch (e) { /* plain */ } throw new Error(why); }
      return r;
    }, (e) => { throw new Error(e.name === 'AbortError' ? 'Stopped.' : 'The Pluton Lunar Stacker app isn\'t running. Open it again, then reload this page.'); });
  }
  postMessage(m) {
    const { id } = m;
    this.job(m).then((result) => this.onmessage && this.onmessage({ data: { id, result } }), (e) => this.onmessage && this.onmessage({ data: { id, error: String(e.message || e) } }));
  }
  async job({ id, op, ...m }) {
    await this.opened;
    const json = async (r) => r.json();
    if (op === 'boot') return { ok: 1, threads: true };
    if (op === 'mem') return 0;
    if (op === 'run') {
      const r = await this.ask('run', {}, JSON.stringify({ args: m.args }));
      const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', last = null, exit = null;
      const line = (t) => { let d; try { d = JSON.parse(t); } catch (e) { return; } if (d && 'step' in d) this.onmessage && this.onmessage({ data: { id, step: d } }); else if (d && '_exit' in d) exit = d._exit; else last = d; };
      for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let e; while ((e = buf.indexOf('\n')) >= 0) { line(buf.slice(0, e)); buf = buf.slice(e + 1); } }
      if (buf.trim()) line(buf);
      return last || { ok: 0, error: exit === null ? 'The Pluton Lunar Stacker app stopped.' : `The engine stopped unexpectedly (code ${exit}).` };
    }
    if (op === 'mount') return json(await this.ask('mount', { name: m.file.name }, m.file));
    if (op === 'unmount') { await this.ask('unmount', { dir: m.dir }); return {}; }
    if (op === 'put') { await this.ask('put', { path: m.path }, m.data); return {}; }
    if (op === 'get') return new Uint8Array(await (await this.ask('get', { path: m.path })).arrayBuffer());
    if (op === 'rm') { await this.ask('rm', {}, JSON.stringify({ paths: m.paths })); return {}; }
    if (op === 'has') return (await json(await this.ask('has', { path: m.path }))).has;
    if (op === 'cuts') {   // the app keeps them on disk: send just the ones it hasn't got
      for (const b of m.blobs) if (!(await json(await this.ask('has', { path: `/cuts/${b.name}` }))).has) await this.ask('put', { path: `/cuts/${b.name}` }, b.data);
      return {};
    }
    throw new Error(`No such job: ${op}`);
  }
  terminate() { this.ctl.abort(); this.ask('close', {}, null, null).catch(() => {}); }
}

// ---------------------------------------------------------------- engine workers
// threads=0 in the address runs it the way browsers without shared memory do
const threads = !!NATIVE || (typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated && !/[?&]threads=0\b/.test(location.search));
class Engine {
  constructor(flavour) { this.flavour = flavour; this.n = 0; this.wait = new Map(); this.start(); }
  start() {
    this.w = NATIVE ? new NativePort() : new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    this.w.onmessage = (e) => {
      const { id, step, result, error } = e.data, p = this.wait.get(id);
      if (!p) return;
      if (step) { if (p.tick) p.tick(step); return; }
      this.wait.delete(id);
      if (error) p.no(new Bad(error)); else p.ok(result);
    };
    this.w.onerror = (e) => { e.preventDefault(); this.fail(new Bad('The engine stopped (the browser may be short of memory).')); };
    this.has = new Set();
    this.ready = this.call('boot', { flavour: this.flavour });
  }
  fail(err) { for (const p of this.wait.values()) p.no(err); this.wait.clear(); }
  call(op, msg = {}, tick = null, transfer = []) {
    const id = ++this.n;
    return new Promise((ok, no) => { this.wait.set(id, { ok, no, tick }); this.w.postMessage({ id, op, ...msg }, transfer); });
  }
  async run(args, tick) {
    await this.ready;
    const out = await this.call('run', { args: args.map(String) }, tick);
    if (!out.ok) {
      const err = new Bad(out.error || 'The stacking engine failed.'); err.memory = !!out.memory;
      if (out.dead) this.restart(err);   // what it was holding is put back from here when next needed
      throw err;
    }
    return out;
  }
  restart(why) { this.w.terminate(); this.fail(why || new Stopped()); this.start(); }
  close() { this.w.terminate(); this.fail(new Stopped()); }
}
const cores = (NATIVE && NATIVE.cores) || navigator.hardwareConcurrency || 4, memory = navigator.deviceMemory || 8;

// ---------------------------------------------------------------- memory
// A browser tab gives the engine at most 4 GB (less in Safari, far less on a phone), and running out ends it, and an
// engine's memory never shrinks back. Measured (Dec 28, 2026) on 204 small cuts and on 15 cuts of a moon 2,100 pixels
// across (14 MB each): 128 MB to start; lining up keeps about 4 times the cuts, plus about 12 times one cut for every
// thread (16 threads: 3.1 GB, 8: 2.2 GB, 4: 1.5 GB for the 15); stacking and developing take up to about 150 bytes per
// stacked pixel, the stack being about 2.5 moon radii (on the sensor) times Size across. A raw reader takes about
// 200 MB over its start for a 45 MP raw, so readers are closed once the photos are read.
const MB = 1048576, ua = navigator.userAgent;
const appleTouch = /iPhone|iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const safari = /Safari/.test(ua) && !/Chrome|Chromium|Edg|Firefox|OPR/.test(ua);
// Safari closes a page it thinks uses too much memory and reloads it, with no warning to the page. So before each big
// step the page notes what it's doing (sessionStorage lasts through that reload); finding the note on load means the
// browser closed it, and the page then keeps to well under what that step needed (localStorage moonstack.budget, MB).
const BUSY = 'moonstack.busy', LEARNED = 'moonstack.budget', LEFT = 'moonstack.left';
const store = (k, v, where = localStorage) => { try { if (v == null) where.removeItem(k); else where.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) { /* private window */ } };
const recall = (k, where = localStorage) => { try { return JSON.parse(where.getItem(k)); } catch (e) { return null; } };
const STARTING = NATIVE ? Infinity : (appleTouch ? 900 : safari ? 1500 : memory <= 4 ? 1500 : 2800) * MB;   // the app has no such limit
let notice = '';
{
  // pagehide marks a reload or leaving on purpose (a browser closing the page for memory gives it no such chance)
  const was = recall(BUSY, sessionStorage), left = recall(LEFT, sessionStorage); store(BUSY, null, sessionStorage); store(LEFT, null, sessionStorage);
  addEventListener('pagehide', () => store(LEFT, 1, sessionStorage));
  addEventListener('pageshow', (e) => { if (e.persisted) store(LEFT, null, sessionStorage); });   // came back to it
  if (was && was.mb && !left && !NATIVE) {
    const mb = Math.max(500, Math.round(Math.min(was.mb, recall(LEARNED) || 1e9, STARTING / MB) * 0.6));
    store(LEARNED, mb);
    notice = `This browser closed the page last time while ${was.what} ${was.n} photo${was.n === 1 ? '' : 's'}, for using too much memory. From now on Pluton Lunar Stacker keeps to about ${(mb / 1024).toFixed(1)} GB here, so it will ask for fewer photos or use a smaller Size. The Pluton Lunar Stacker app (Get the app, top right) has no such limit.`;
  }
}
const BUDGET = NATIVE ? Infinity : (Number(new URLSearchParams(location.search).get('budget')) || Math.min(STARTING / MB, recall(LEARNED) || 1e9)) * MB;   // budget=<MB> in the address to try it smaller
const busy = (what, n, bytes) => { if (!NATIVE) store(BUSY, { what, n, mb: Math.round(bytes / MB) }, sessionStorage); };
function sizes(s) {
  const good = s.photos.filter((p) => p.ok && cuts.has(p.key));
  const bytes = good.reduce((a, p) => a + cuts.get(p.key).mrw.size, 0), rs = good.map((p) => p.r).sort((a, b) => a - b);
  return { n: good.length, bytes, one: good.length ? bytes / good.length : 0, r: rs.length ? rs[rs.length >> 1] : 0 };
}
const lineUpNeeds = (z, T) => 128 * MB + 4 * z.bytes + 12 * z.one * T;
const stackNeeds = (z, scale) => 128 * MB + z.bytes + 150 * (2.5 * z.r * scale) ** 2;
const MAXT = threads ? Math.min(16, cores) : 1;
// as many threads as fit (more than 8 hardly helps)
const lineUpThreads = (z) => { for (let T = Math.min(8, MAXT); T >= 1; T--) if (lineUpNeeds(z, T) <= BUDGET) return T; return 0; };
let main = null, readers = [];
function engines() {
  if (!main) {
    main = new Engine(threads ? 'mt' : 'st');
  }
  return main;
}
function openReaders() {
  if (readers.length) return;
  readers = Array.from({ length: readerCount() }, () => new Engine('st'));
}
// Each reader reads one raw at a time on one core, and needs about 450 MB for a big raw (61 MP): as many as the cores
// and the memory allow, leaving 1 GB for the rest. ?readers=N in the address to try another number.
function readerCount() {
  const asked = Number(new URLSearchParams(location.search).get('readers'));
  if (asked >= 1) return Math.min(8, asked);
  if (NATIVE) return Math.max(2, Math.min(4, Math.floor(cores / 2)));   // a browser opens 6 connections to one address at most: 2 stay free
  if (appleTouch || safari) return 1;   // Safari closes pages for memory long before the 4 GB limit
  return Math.max(1, Math.min(4, Math.floor(cores / 2), Math.floor((BUDGET / MB - 1000) / 450)));
}
function closeReaders() { for (const r of readers) r.close(); readers = []; }

// ---------------------------------------------------------------- photos the visitor chose
const files = new Map();          // "path" the page knows -> File
let nextFile = 0;
function remember(list) {
  const rows = [];
  for (const f of list) {
    if (!RAW.test(f.name) || f.name.startsWith('.')) continue;
    const path = `f${++nextFile}/${f.webkitRelativePath || f.name}`;
    files.set(path, f); rows.push([f.lastModified, path]);
  }
  if (!rows.length) throw new Bad('Those aren\'t raw photos Pluton Lunar Stacker can read (CR3, CR2, DNG, NEF, ARW...).');
  rows.sort((a, b) => a[0] - b[0]);
  const groups = [[rows[0]]];
  for (const r of rows.slice(1)) { if (r[0] - groups.at(-1).at(-1)[0] > GAP) groups.push([]); groups.at(-1).push(r); }
  const pad = (n) => String(n).padStart(2, '0'), stamp = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  return { n: rows.length, groups: groups.reverse().map((g) => ({ n: g.length, from: stamp(g[0][0]), to: stamp(g.at(-1)[0]), paths: g.map((x) => x[1]) })) };
}
// the browser's own file window; must open straight from the click. The input stays in the page until it answers (Safari
// can drop one that isn't, and the choice never arrives), and a new click replaces a window that never answered.
let choosing = null;
function chooser(what) {
  if (choosing) choosing();
  return new Promise((ok, no) => {
    const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.hidden = true;
    if (what === 'folder') i.webkitdirectory = true; else i.accept = '.cr3,.cr2,.crw,.dng,.nef,.nrw,.arw,.orf,.rw2,.pef,.srw,.3fr,.iiq';
    const done = (f) => { if (choosing === end) choosing = null; i.remove(); f(); }, end = () => done(() => ok({}));
    i.onchange = () => done(() => { try { ok(i.files.length ? remember(i.files) : {}); } catch (e) { no(e); } });
    i.oncancel = end; choosing = end;
    document.body.append(i); i.click();
  });
}
// photos or folders dropped on the page
async function dropped(dt) {
  const out = [], walk = async (entry) => {
    if (!entry) return;
    if (entry.isFile) out.push(await new Promise((ok, no) => entry.file(ok, no)));
    else if (entry.isDirectory) {
      const rd = entry.createReader();
      for (;;) { const batch = await new Promise((ok, no) => rd.readEntries(ok, no)); if (!batch.length) break; for (const e of batch) await walk(e); if (out.length > 5000) break; }
    }
  };
  const entries = [...dt.items].map((it) => it.webkitGetAsEntry && it.webkitGetAsEntry()).filter(Boolean);
  if (entries.length) for (const e of entries) await walk(e); else out.push(...dt.files);
  return remember(out);
}

const hex = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 24);

// ---------------------------------------------------------------- a set of photos (as in stacker.py)
const sets = new Map(), cuts = new Map(), saves = new Map();   // cuts: photo key -> {mrw, thumb, info}
const pub = (s) => { const o = {}; for (const [k, v] of Object.entries(s)) if (!k.startsWith('_')) o[k] = v; o.photos = s.photos.map(({ path, ...p }) => p); return JSON.parse(JSON.stringify(o)); };
function get(id) { const s = sets.get(id); if (!s) throw new Bad('Those photos aren\'t loaded any more; choose them again.'); return s; }

async function openSet(paths) {
  engines();
  if (!paths || !paths.length) throw new Bad('Choose some photos first.');
  if (paths.length > MOST) throw new Bad(`That's ${paths.length} photos; ${MOST} at a time is the most. Choose just the moon ones.`);
  const photos = [];
  for (const path of paths) {
    const f = files.get(path); if (!f) throw new Bad('Choose the photos again.');
    photos.push({ name: f.name, path, key: await hex(`${f.name}|${f.size}|${f.lastModified}`), ok: null, why: '' });
  }
  const id = await hex(photos.map((p) => p.key).sort().join('|'));
  const old = sets.get(id);
  if (old && !['failed', 'stopped'].includes(old.phase)) return pub(old);
  const s = { id, phase: 'reading', text: '', done: 0, total: photos.length, photos, error: '', rev: 0, stats: null,
    opts: { scale: 2, keep: 0, local: true, reject: true, skip: [] }, folder: '', saveTo: '', meta: {}, _stop: false };
  sets.set(id, s);
  guard(s, async () => { await read(s); await align(s); await stack(s); });
  return pub(s);
}

async function guard(s, work) {
  try { await work(); Object.assign(s, { phase: 'ready', text: '' }); store(BUSY, null, sessionStorage); }
  catch (e) {
    if (e instanceof Stopped || s._stop) Object.assign(s, { phase: s.rev ? 'ready' : 'stopped', text: '' });
    else Object.assign(s, { phase: s.rev ? 'ready' : 'failed', text: '', error: e instanceof Bad ? e.message : `Something broke: ${e.message || e}` });
    store(BUSY, null, sessionStorage);
  }
  s._stop = false;
}

async function read(s) {
  Object.assign(s, { phase: 'reading', done: 0, total: s.photos.length });
  const queue = [...s.photos];
  // no good guess of a reader's peak: a close while reading just lowers the budget
  if (queue.some((p) => !cuts.has(p.key))) { openReaders(); busy('reading', queue.length, BUDGET); }
  // an engine's memory never shrinks: one grown big on other photos starts afresh (what it held comes back when needed)
  if (main && (await main.call('mem').catch(() => 0)) > 700 * MB) main.restart();
  const one = async (eng, ph) => {
    let c = cuts.get(ph.key);
    if (!c) {
      await eng.ready;
      const { path, dir } = await eng.call('mount', { file: files.get(ph.path) });
      const out = `/work/${ph.key}.mrw`;
      try {
        const info = await eng.run(['read', path, out]);
        const mrw = await eng.call('get', { path: out }), jpg = await eng.call('get', { path: out + '.jpg' });
        c = { mrw: new Blob([mrw]), info, thumb: URL.createObjectURL(new Blob([jpg], { type: 'image/jpeg' })) }; cuts.set(ph.key, c);
      } finally { eng.call('unmount', { dir }).catch(() => {}); eng.call('rm', { paths: [out, out + '.jpg'] }).catch(() => {}); }
    }
    const d = c.info;
    Object.assign(ph, { ok: true, clipped: d.clipped, level: d.level, r: d.r, thumb: c.thumb });
    if (!Object.keys(s.meta).length) for (const k of ['model', 'lens', 'iso', 'shutter', 'aperture', 'focal', 'date']) s.meta[k] = d[k];
  };
  try {
    await Promise.all((readers.length ? readers : [null]).map(async (eng) => {
      while (queue.length && !s._stop) {
        const ph = queue.shift();
        try { await one(eng, ph); } catch (e) { if (s._stop) break; ph.ok = false; ph.why = e.message; if (!(e instanceof Bad)) eng.restart(); }
        s.done++;
      }
    }));
  } finally { closeReaders(); }   // their memory back before the line-up
  if (s._stop) throw new Stopped();
  if (!s.photos.some((p) => p.ok)) {
    const why = s.photos[0].why;
    throw new Bad(s.photos.length > 1 ? `None of the ${s.photos.length} photos can be used. ${why}` : why);
  }
}

// the main engine is lent the cuts it works on (read-only, from the page's Blobs)
async function give(keys) {
  if (keys.every((k) => main.has.has(k))) return;
  for (const k of keys) main.has.add(k);
  await main.call('cuts', { blobs: [...main.has].filter((k) => cuts.has(k)).map((k) => ({ name: `${k}.mrw`, data: cuts.get(k).mrw })) });
}
const tick = (s) => (d) => { if (!s._stop) Object.assign(s, { text: d.step, done: d.done, total: d.total }); };

async function align(s) {
  const good = s.photos.filter((p) => p.ok), z = sizes(s), T = lineUpThreads(z);
  if (!T) {
    const most = Math.max(2, Math.floor((BUDGET - 128 * MB - 24 * z.one) / (4 * z.one)));
    throw new Bad(`The moon is so big in these photos that ${z.n} of them won't fit in the memory this browser gives a page. Try again with about ${most} of them. The Pluton Lunar Stacker app (Get the app, top right) has no such limit.`);
  }
  Object.assign(s, { phase: 'aligning', done: 0, total: 0, text: '' }); busy('lining up', z.n, lineUpNeeds(z, T));
  await main.ready; await give(good.map((p) => p.key));
  await main.call('put', { path: `/sets/${s.id}/list.txt`, data: new TextEncoder().encode(good.map((p) => `/cuts/${p.key}.mrw\n`).join('')).buffer });
  const out = await main.run(['align', `/sets/${s.id}`, ...(NATIVE ? [] : [`--threads=${T}`])], tick(s));
  const best = Math.max(...out.frames.map((f) => f.q), 0) || 1;
  good.forEach((p, i) => { const f = out.frames[i]; Object.assign(p, { ok: !!f.ok, why: f.why, q: Math.round(f.q / best * 1000) / 1000, turn: f.turn, shimmer: f.shimmer }); });
  s.order = good.map((p) => p.key); s.best = good[out.ref].key;
  s._align = await main.call('get', { path: `/sets/${s.id}/align.mal` });
}

async function stack(s) {
  const o = s.opts, rev = s.rev + 1;
  Object.assign(s, { phase: 'stacking', done: 0, total: 0, text: '', note: '' });
  // the biggest Size up to the one chosen that fits in the browser's memory
  const z = sizes(s), want = o.scale, fits = [want, 1.5, 1].filter((x) => x <= want).find((x) => stackNeeds(z, x) <= BUDGET);
  if (!fits) throw new Bad('This moon is too big in the frame for a browser to stack, even at 1x. Choose fewer photos, or use a computer with more memory in Chrome or Edge. The Pluton Lunar Stacker app (Get the app, top right) has no such limit.');
  busy('stacking', z.n, Math.max(stackNeeds(z, fits), recall(BUSY, sessionStorage)?.mb * MB || 0));
  if (fits !== want) { o.scale = fits; s.note = `The moon is so big in these photos that ${want}x won't fit in the memory this browser gives a page, so this is ${fits}x${fits === 1 ? ' (the size it is in your photos)' : ''}. The Pluton Lunar Stacker app (top right) can make it bigger.`; }
  const skip = s.order.map((k, i) => (o.skip.includes(k) ? i : -1)).filter((i) => i >= 0).join(',');
  if (s.order.length && s.order.every((k) => o.skip.includes(k) || !s.photos.find((p) => p.key === k).ok)) throw new Bad('Every photo is left out. Bring some back first.');
  await setReady(s, false);
  const out = await main.run(['stack', `/sets/${s.id}`, `scale=${o.scale}`, `keep=${o.keep}`, `local=${o.local ? 1 : 0}`, `reject=${o.reject ? 1 : 0}`, `out=stack_${rev}.msk`, ...(skip ? [`skip=${skip}`] : []), ...(NATIVE ? [] : [`--threads=${Math.min(8, MAXT)}`])], tick(s));
  delete out.ok;
  s._msk = await main.call('get', { path: `/sets/${s.id}/stack_${rev}.msk` });
  main.call('rm', { paths: [`/sets/${s.id}/stack_${s.rev}.msk`] }).catch(() => {});
  Object.assign(s, { rev, stats: out });
}

// after a restart (Stop, or the browser took the engine away) the main engine gets back what it needs
async function setReady(s, withStack = true) {
  await main.ready;
  const dir = `/sets/${s.id}`;
  if (!(await main.call('has', { path: `${dir}/list.txt` }))) {
    const good = s.order || s.photos.filter((p) => p.ok).map((p) => p.key);
    await give(good);
    await main.call('put', { path: `${dir}/list.txt`, data: new TextEncoder().encode(good.map((k) => `/cuts/${k}.mrw\n`).join('')).buffer });
    if (s._align) await main.call('put', { path: `${dir}/align.mal`, data: s._align.slice().buffer });
  }
  if (withStack && s.rev && !(await main.call('has', { path: `${dir}/stack_${s.rev}.msk` }))) await main.call('put', { path: `${dir}/stack_${s.rev}.msk`, data: s._msk.slice().buffer });
  return `${dir}/stack_${s.rev}.msk`;
}

function again(id, b) {
  const s = get(id);
  if (s.phase !== 'ready') throw new Bad('It\'s still working on these photos.');
  const keys = new Set(s.photos.map((p) => p.key));
  s.opts = { scale: Math.min(3, Math.max(1, Number(b.scale) || 2)), keep: Math.min(1, Math.max(0, Number(b.keep) || 0)), local: b.local !== false, reject: b.reject !== false, skip: (b.skip || []).filter((k) => keys.has(k)) };
  Object.assign(s, { phase: 'stacking', done: 0, total: 0, error: '', _stop: false });
  guard(s, () => stack(s));
  return pub(s);
}

function stop(id) {
  const s = get(id);
  if (!['ready', 'failed', 'stopped'].includes(s.phase)) {
    s._stop = true;
    if (s.phase === 'reading') closeReaders(); else main.restart();
  }
  return { ok: true };
}

// ---------------------------------------------------------------- pictures
const paramString = (p, only) => Object.entries(p || {}).filter(([k, v]) => PARAMS.has(k) && v != null && (!only || only.includes(k))).map(([k, v]) => `${k}=${Number(v).toPrecision(6).replace(/\.?0+$/, '')}`).join(';');
let mapIn = null;   // NASA's moon map, fetched from this site the first time the dark side is used
async function mapArg(p) {
  if (!(Number(p.darkSide) > 0) || p.plain) return [];
  if (!mapIn || mapIn.eng !== main.w) {
    const w = main.w;
    mapIn = { eng: w, ready: (async () => {
      const r = await fetch(MAP_URL); if (!r.ok) throw new Bad('Couldn\'t fetch NASA\'s moon map for the dark side.');
      await main.call('put', { path: MAP_PATH, data: await r.arrayBuffer() });
    })() };
  }
  try { await mapIn.ready; } catch (e) { mapIn = null; throw e; }
  return [`moonmap=${MAP_PATH}`];
}

// renders one at a time, the big previews before the little look pictures
const jobs = []; let painting = false;
function queue(big, fn) { return new Promise((ok, no) => { jobs.push({ big, fn, ok, no }); jobs.sort((a, b) => b.big - a.big); pump(); }); }
async function pump() {
  if (painting) return; painting = true;
  while (jobs.length) { const j = jobs.shift(); try { j.ok(await j.fn()); } catch (e) { j.no(e); } }
  painting = false;
}
let nr = 0;
async function render({ id, params, size, crop }) {
  const s = get(id); if (!s.rev) throw new Bad('Those photos aren\'t stacked yet.');
  size = Math.max(64, Math.min(4096, Math.round(size || 1400)));
  const bytes = await queue(size > 300, async () => {
    const msk = await setReady(s), out = `/work/r${++nr}.jpg`;
    const args = ['render', msk, out, paramString(params), 'quality=92', `size=${size}`, ...(await mapArg(params || {}))];
    if (crop) args.push('crop=' + crop.map((v) => Math.min(1, Math.max(0, Number(v))).toFixed(5)).join(','));
    await main.run(args);
    const b = await main.call('get', { path: out }); main.call('rm', { paths: [out] }).catch(() => {}); return b;
  });
  return URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' }));
}

function save({ id, params, kinds, name }) {
  const s = get(id); if (!s.rev) throw new Bad('Those photos aren\'t stacked yet.');
  kinds = Object.keys(KINDS).filter((k) => (kinds || []).includes(k));
  if (!kinds.length) throw new Bad('Choose at least one kind of file.');
  const stem = String(name || '').replace(/[\\/:*?"<>|]+/g, '').replace(/\.(tiff?|dng|jpe?g)$/i, '').trim().replace(/^[ .]+|[ .]+$/g, '');
  if (!stem) throw new Bad('Give the picture a name.');
  params = Object.fromEntries(Object.entries(params || {}).filter(([k]) => k !== 'single' && k !== 'plain'));
  const jid = Math.random().toString(16).slice(2, 14), job = { id: jid, total: kinds.length, done: 0, failed: [], files: [], running: true, folder: 'Downloads', current: stem + KINDS[kinds[0]], started: Date.now() };
  saves.set(jid, job);
  (async () => {
    for (const k of kinds) {
      const file = stem + KINDS[k]; job.current = file;
      try {
        const bytes = await queue(true, async () => {
          const msk = await setReady(s), ext = KINDS[k].split('.').pop(), out = `/work/save.${ext}`;
          const p = ['plain', 'rawdng'].includes(k) ? paramString(params, SHAPE) + ';plain=1' : paramString(params);
          await main.run(['render', msk, out, p, 'quality=97', ...(await mapArg(['plain', 'rawdng'].includes(k) ? {} : params))]);
          const b = await main.call('get', { path: out }); main.call('rm', { paths: [out] }).catch(() => {}); return b;
        });
        const type = { tif: 'image/tiff', dng: 'image/x-adobe-dng', jpg: 'image/jpeg' }[KINDS[k].split('.').pop()];
        const url = URL.createObjectURL(new Blob([bytes], { type })), a = document.createElement('a');
        a.href = url; a.download = file; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 15 * 60000);
        // Browsers let one download start by itself and block the next ones (it comes after the picture is made, not
        // straight from the click), so app.js also offers each file as a link to click, which always works.
        dispatchEvent(new CustomEvent('moonstack:saved', { detail: { file, url } }));
        job.files.push(file);
      } catch (e) { job.failed.push(`${file}: ${e.message}`); }
      job.done++;
    }
    Object.assign(job, { running: false, current: '', secs: Math.round((Date.now() - job.started) / 100) / 10 });
  })();
  return { ...job };
}

// ---------------------------------------------------------------- the calls the page makes
let looks = null, bootErr = '';
// the engine is built with WebAssembly SIMD (Chrome 91, Firefox 89, Safari 16.4 and later): a tiny SIMD module tells
const simd = (() => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; } })();
async function tool() {
  if (!NATIVE && !simd) throw new Bad('This browser is too old for Pluton Lunar Stacker. Update it (Safari 16.4 or newer), or use Chrome, Edge or Firefox, or get the app (top right).');
  try {
    const m = engines();
    await m.ready;
    if (!looks) looks = (await m.run(['looks'])).looks;
    return { ready: true, looks, build: {}, threads };
  } catch (e) { bootErr = e.message; throw new Bad(`Pluton Lunar Stacker couldn't start in this browser: ${e.message}`); }
}
export function settings() { try { return JSON.parse(localStorage.getItem(SETTINGS) || '{}'); } catch (e) { return {}; } }
function route(method, url, body) {
  const m = url.match(/^\/api\/stack\/set\/([0-9a-f]{24})(\/again|\/stop)?$/);
  if (method === 'GET' && url === '/api/stack/tool') return tool();
  if (method === 'POST' && url === '/api/stack/pick') return chooser(body.what);
  if (method === 'POST' && url === '/api/stack/open') return openSet(body.paths);
  if (m && method === 'GET' && !m[2]) return pub(get(m[1]));
  if (m && m[2] === '/again') return again(m[1], body);
  if (m && m[2] === '/stop') return stop(m[1]);
  if (method === 'POST' && url === '/api/stack/save') return save(body);
  const j = url.match(/^\/api\/stack\/save\/(\w+)$/);
  if (j) { const job = saves.get(j[1]); if (!job) throw new Bad('No such save.'); return { ...job, files: [...job.files], failed: [...job.failed] }; }
  if (method === 'POST' && url === '/api/settings') { const v = { ...settings(), ...body }; try { localStorage.setItem(SETTINGS, JSON.stringify(v)); } catch (e) { throw new Bad('This browser won\'t keep settings (private window?).'); } return v; }
  throw new Bad('Not in the web version.');
}
// Pluton's api.get / api.post, answered here. A pick has to open its window inside the click, so nothing waits first.
const call = (method, url, body) => { try { return Promise.resolve(route(method, url, body || {})); } catch (e) { return Promise.reject(e); } };
export { notice, NATIVE };
export const api = {
  web: true,
  threads,
  get: (url) => call('GET', url),
  post: (url, body) => call('POST', url, body),
  render: (body) => render(body),
  drop: (dt) => dropped(dt),
};
