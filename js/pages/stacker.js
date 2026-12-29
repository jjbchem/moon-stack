// Moon Stack: many raw photos of the moon, handheld is fine, lined up and merged into one clean, sharper picture. Choose the
// folder, watch it read, line up and stack, leave out bad photos, pick a look, and save a TIFF, a DNG or a JPEG.
// The work runs in moonstack/build/pluton_moon (app/stacker.py). The web version (moonweb/) runs this same page with api.web set:
// its api answers from the engine as WebAssembly in the browser.
import { h, icon, clear, toast, field, input, seg, api, confirmBox, timeOf, parse } from '../ui.js';

const KEY = 'pluton.stack', EDITS = 'pluton.stack.edits', KEEP_EDITS = 60, MOON_KM = 3474;
const SLIDERS = [
  ['Detail', [['detail', 'Sharpen', 0, 100, 1, 'Undoes the blur measured on the moon\'s own edge'], ['fine', 'Fine', -100, 100, 1, 'Tiny craters and rays'], ['medium', 'Medium', -100, 100, 1, 'Craters and mountains'],
    ['large', 'Large', -100, 100, 1, 'The shape of the seas'], ['noise', 'Clean up', 0, 100, 1, 'Smooths grain where there\'s no real detail']]],
  ['Light', [['exposure', 'Exposure', -3, 3, .05], ['contrast', 'Contrast', -100, 100, 1], ['highlights', 'Highlights', -100, 100, 1], ['shadows', 'Shadows', -100, 100, 1, 'Opens the ground near the night side']]],
  ['Color', [['color', 'Minerals', 0, 100, 1, '0 is black and white, 10 is what the camera saw, 100 is strong. The colors are real: blue is titanium-rich lava, orange is iron'],
    ['colorSmooth', 'Smooth', 0, 100, 1, 'Cleans the color without touching the detail'], ['even', 'Even', 0, 100, 1, 'Takes out a color cast that runs across the whole moon'],
    ['warmth', 'Warmth', -100, 100, 1], ['tint', 'Tint', -100, 100, 1, '+ magenta, - green'],
    ['orange', 'Orange', 0, 200, 1, 'The orange (iron-rich) colors: 0 takes them out, 100 as they are, 200 doubles them'], ['blue', 'Blue', 0, 200, 1, 'The blue (titanium-rich) colors: 0 takes them out, 100 as they are, 200 doubles them']]],
  ['Color shift', [['hueShift', 'Hue shift', -180, 180, 1, 'Turns every color round the color wheel, brightness kept: 180 flips blue and orange'],
    ['shadowHue', 'Shadow color', 0, 360, 1, 'The color Shadow tint uses'], ['shadowTint', 'Shadow tint', 0, 100, 1, 'Colors the dark tones'],
    ['highHue', 'Light color', 0, 360, 1, 'The color Light tint uses'], ['highTint', 'Light tint', 0, 100, 1, 'Colors the bright tones']]],
  ['Glow', [['glow', 'Glow', 0, 100, 1, 'A soft halo from the moon’s own light'], ['glowSize', 'Size', 0, 100, 1, 'How far the halo spreads'],
    ['glowHue', 'Color', 0, 360, 1, 'The color for the halo'], ['glowTint', 'Color amount', 0, 100, 1, '0 is the moon’s own light, 100 is the color above'],
    ['glowRings', 'Corona rings', 0, 100, 1, 'Rainbow rings round the moon, red outside, as thin cloud makes them. Widen Sky around to see more of them'],
    ['ringColor', 'Ring color', 0, 100, 1, 'How rainbow the rings are: 0 keeps the glowing rings in plain white'],
    ['glowStreak', 'Streak', 0, 100, 1, 'A long lens streak through the bright parts, like a widescreen movie camera'],
    ['streakAngle', 'Streak angle', -90, 90, 1, 'Turns the streak: 0 is level, 90 straight up and down']]],
  ['Edge glow', [['edgeGlow', 'Edge glow', 0, 100, 1, 'A smooth white glow rolling off the lit edge into space, its shape measured from the moon photos you liked: 100 is as strong as the full-moon one. It stays in the sky, so the moon keeps its detail'],
    ['edgeReach', 'Reach', 0, 150, 1, 'How far out it fades: 50 like the full-moon photo, about 22 like the half-lit one, 150 eight times as far'],
    ['edgeHue', 'Hue', 0, 360, 1, 'The color for the edge glow (shows once Saturation is up)'], ['edgeTint', 'Saturation', 0, 100, 1, '0 is white, 100 is the full color above']]],
  ['Stars', [['stars', 'Stars', 0, 100, 1, 'Adds made-up stars to the sky. They are drawn, not photographed: a camera can’t catch the stars and the bright moon in one shot. Widen Sky around for more sky'],
    ['starSeed', 'Sky', 1, 9999, 1, 'Which sky: the same number always gives the same stars'],
    ['starBright', 'Brightness', 0, 100, 1, 'How bright the stars are: 0 is off, 50 is normal, 100 is four times as bright'], ['starColor', 'Color', 0, 200, 1, 'How colored the stars are: 0 all white, 50 like the real sky (orange to blue-white, and the odd green one cameras catch), 100 twice, 200 four times as strong']]],
  ['Dark side', [['darkSide', 'Dark side', 0, 100, 1, 'Fills the part the sun isn’t lighting with NASA’s Lunar Reconnaissance Orbiter map of the moon, turned and tilted until its seas and craters line up with yours. It’s the real surface, but from NASA’s map, not your photos. For your own dark side, shoot long exposures near a half moon'],
    ['darkTint', 'Earthshine color', 0, 100, 1, '0 is grey; real earthshine is a touch blue, from sunlight bounced off Earth'],
    ['darkTurn', 'Line-up turn', -15, 15, .25, 'Fine-tunes the line-up if the seas don’t quite meet across the shadow line']]],
  ['Finish', [['rotate', 'Rotate', -180, 180, 1], ['rotateFine', 'Fine rotate', -45, 45, .1, 'Small turns on top of Rotate, a tenth of a degree at a time'], ['space', 'Sky around', 2, 300, 1, 'Empty sky on each side, in % of the moon']]],
];
const SHAPE = ['rotate', 'rotateFine', 'space', 'mirror', 'sky', 'darkSide', 'darkTint', 'darkTurn'];     // yours, not the look's
const SHAPE0 = { rotate: 0, rotateFine: 0, space: 12, mirror: 0, sky: 0, darkSide: 0, darkTint: 30, darkTurn: 0 };
const PSHAPE = ['space', 'sky', 'darkSide', 'darkTint', 'darkTurn'];   // what a preset carries besides the look: not the photo's own rotate and mirror
const KINDS = [['tif', 'TIFF', '16-bit, with your look, for Photoshop or Lightroom'], ['dng', 'DNG', 'With your look, the same as the preview. Lightroom and Photoshop open it like a raw, so you can keep editing'],
  ['plain', 'Plain TIFF', 'The stack with no sharpening and no look, 16-bit'], ['rawdng', 'Untouched DNG', 'The stack before any look or sharpening, in the camera’s own colours, to edit from scratch'], ['jpg', 'JPEG', 'With your look, ready to share']];
const PHASES = [['reading', 'Read'], ['aligning', 'Line up'], ['stacking', 'Stack']];
const STEP = { reading: 'Reading the raws and finding the moon', aligning: 'Lining them up', stacking: 'Merging them' };

export default async function stacker(view, ctx) {
  ctx.head.set({ title: 'Moon Stack' });
  let st = { last: '', kinds: ['tif', 'dng'], saveDir: '', pickDir: '' }, edits = {};
  try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; edits = JSON.parse(localStorage.getItem(EDITS) || '{}'); } catch (e) { /* private window */ }
  const keep = () => {
    const ids = Object.keys(edits);
    if (ids.length > KEEP_EDITS) ids.sort((a, b) => (edits[a].at || 0) - (edits[b].at || 0)).slice(0, ids.length - KEEP_EDITS).forEach((k) => delete edits[k]);
    try { localStorage.setItem(KEY, JSON.stringify(st)); localStorage.setItem(EDITS, JSON.stringify(edits)); } catch (e) { /* full */ }
  };
  let locked = '';
  let tool = await api.get('/api/stack/tool').catch((e) => { locked = e.message; return { ready: false, looks: [] }; });
  let looks = [], set = null, opts = null;       // set = what the server knows, opts = the stacking choices on the page
  const readLooks = () => { looks = (tool.looks || []).map((l) => ({ ...l, p: Object.fromEntries(l.params.split(';').filter(Boolean).map((x) => { const [k, v] = x.split('='); return [k, Number(v)]; })) })); };
  readLooks();
  const alive = () => view.isConnected;

  // ---- the look and the sliders, kept per set of photos
  const mine = () => { const e = (edits[set.id] ||= { look: 0, p: {}, shape: { ...SHAPE0 } }); e.at = Date.now(); return e; };
  const lookOf = (e) => looks[e.look] || looks[0] || { p: {} };
  function params(extra = {}, look = null) { const e = mine(); return { ...(look ? look.p : { ...lookOf(e).p, ...e.p }), ...e.shape, ...extra }; }

  // ---------------------------------------------------------------- the tool itself
  const toolLine = h('div');
  function drawTool() {
    clear(toolLine);
    if (tool.ready) return;
    if (locked) { toolLine.append(h('div.ir-build', h('div.small', api.web ? locked : 'Stacking runs on the computer. Open Pluton there to use it.'))); return; }
    const b = tool.build || {};
    toolLine.append(h('div.ir-build', h('div.small', b.running ? 'Building the stacking tool, about a minute…' : b.ok === false ? 'The build failed:' : 'The stacking tool isn\'t built on this computer yet.'),
      b.ok === false ? h('pre.small.faint.ir-log', b.log || '') : null,
      b.running ? null : h('button.btn.primary.sm', { onclick: async () => { try { tool.build = await api.post('/api/stack/build'); } catch (e) { toast(e.message, 'err'); } drawTool(); pollBuild(); } }, icon('bolt', 13), 'Build it')));
  }
  async function pollBuild() {
    while (alive()) {
      await new Promise((r) => setTimeout(r, 2000));
      tool = await api.get('/api/stack/tool').catch(() => tool); drawTool();
      if (!(tool.build || {}).running) { if (tool.ready) { readLooks(); toast('Stacking tool built', 'ok'); drawEmpty(); } return; }
    }
  }

  // ---------------------------------------------------------------- choosing photos
  let picking = false, pickNo = 0;
  const status = h('div.small.soft.ir-status');
  async function pick(what) {
    if (picking && !api.web) { toast('The window is already open (it may be behind Pluton)'); return; }   // on the web a new click replaces it
    picking = true; status.textContent = what === 'files' ? 'Opening the file window…' : 'Opening the folder window…';
    let r; const me = ++pickNo;
    try { r = await api.post('/api/stack/pick', { what, start: st.pickDir }); } catch (e) { toast(e.message, 'err'); }
    if (me !== pickNo) return;
    picking = false; status.textContent = '';
    if (!alive() || !r) return;
    if (r.busy) { toast('A Pluton window is already open (it may be behind this one)'); return; }
    if (!r.groups) return;
    const first = r.groups[0].paths[0];
    st.pickDir = first.replace(/[\\/][^\\/]*$/, ''); keep();
    if (r.groups.length === 1) open(r.groups[0].paths); else chooseGroup(r);
  }
  const day = (s) => parse(s).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  function chooseGroup(r) {
    empty.hidden = false; main.hidden = true; work.hidden = true; clear(empty);
    empty.append(h('div.label', 'Which photos?'), h('div.small.soft.mt-s', `${r.n} raws from ${r.groups.length} different times. Pick the moon ones.`),
      h('div.stk-groups', r.groups.map((g) => h('button.stk-group', { onclick: () => open(g.paths) }, h('b', day(g.from)), h('span', `${timeOf(parse(g.from))} to ${timeOf(parse(g.to))}`), h('span.mono.small', `${g.n} photo${g.n === 1 ? '' : 's'}`)))),
      h('div.row.mt-s', h('button.btn.sm', { onclick: () => open(r.groups.flatMap((g) => g.paths)) }, 'Use all of them'), h('button.btn.sm.ghost', { onclick: drawEmpty }, 'Back')));
  }
  async function open(paths) {
    try { show(await api.post('/api/stack/open', { paths })); } catch (e) { toast(e.message, 'err'); }
  }

  // ---------------------------------------------------------------- one set of photos: progress, then the picture
  let polling = 0, shownRev = '';
  function show(s) {
    const fresh = !set || set.id !== s.id;
    set = s;
    if (fresh) { opts = JSON.parse(JSON.stringify(s.opts)); shownRev = ''; view0(); delete nameIn.dataset.mine; dirIn.value = ''; nameIn.value = ''; clear(saveLog); bar.firstChild.style.width = '0%'; }
    if (s.phase === 'ready' || s.rev) { st.last = s.id; keep(); }
    empty.hidden = true; main.hidden = !s.rev;
    const busyNow = !['ready', 'failed', 'stopped'].includes(s.phase);
    work.hidden = !busyNow && !!s.rev && !s.error && !s.note;
    drawWork(busyNow); drawPhotos();
    if (s.rev && `${s.id}.${s.rev}` !== shownRev) { shownRev = `${s.id}.${s.rev}`; if (!fresh) { opts = JSON.parse(JSON.stringify(s.opts)); drawChoices(); drawPhotos(); } fit(); drawStats(); drawZoom(); drawSliders(); refresh(); refreshOne(); drawLooks(); drawSave(); }
    if (busyNow) poll();
  }
  async function poll() {
    const me = ++polling, id = set.id;
    await new Promise((r) => setTimeout(r, 350));
    if (me !== polling || !alive()) return;
    try { const s = await api.get(`/api/stack/set/${id}`); if (me === polling && alive()) show(s); }
    catch (e) { if (me === polling) { toast(e.message, 'err'); if (alive()) setTimeout(() => { if (me === polling) poll(); }, 1500); } }
  }
  const work = h('div.card.stk-work', { hidden: true, dataset: { c: 'blue' } });
  function drawWork(on) {
    clear(work);
    const at = PHASES.findIndex(([k]) => k === set.phase);
    if (on) {
      const share = set.total ? set.done / set.total : 0;
      work.append(h('div.row.wrap', h('span.spin'), h('span', set.phase === 'reading' && set.text ? `${set.text}…` : `${STEP[set.phase]}…`), set.phase === 'reading' ? h('span.mono.small.faint', `${set.done} / ${set.total}`) : null, h('span.grow'),
        h('button.btn.sm', { onclick: () => api.post(`/api/stack/set/${set.id}/stop`).catch((e) => toast(e.message, 'err')) }, icon('x', 13), 'Stop')),
      h('div.stk-steps', PHASES.map(([, label], i) => { const f = h('i'); f.style.width = `${(i < at ? 1 : i === at ? share : 0) * 100}%`; return h('div' + (i === at ? '.on' : ''), h('span', label), h('div.stk-track', f)); })));
      if (set.wait) work.append(h('div.row.mt-s.small', h('span.led.y'), 'Waiting for macOS. Look for a pop-up on the Mac asking if Pluton (it may say python) can open that folder, and press Allow.'));
    } else if (set.phase === 'failed' || set.phase === 'stopped' || set.error) {
      work.append(h('div.row.wrap', h('span.led.' + (set.phase === 'stopped' ? 'y' : 'r')), h('span', set.phase === 'stopped' ? 'Stopped.' : set.error), h('span.grow'),
        set.rev ? null : h('button.btn.sm', { onclick: () => { set = null; drawEmpty(); } }, 'Choose other photos')));
    } else if (set.note) work.append(h('div.row.wrap', h('span.led.y'), h('span', set.note)));   // e.g. the web version stacked at a smaller Size to fit
  }

  // ---------------------------------------------------------------- the photos and how they're stacked
  const strip = h('div.stk-strip'), counts = h('span.small.soft'), againBtn = h('button.btn.primary.sm.stk-again', { hidden: true, onclick: again }, icon('refresh', 13), 'Stack again');
  const choices = h('div.row.wrap.stk-choices');
  const tiles = new Map(); let stripFor = '';
  function drawPhotos() {
    photosCard.hidden = !set.photos.length;
    if (stripFor !== set.id) {
      stripFor = set.id; clear(strip); tiles.clear();
      for (const p of set.photos) {
        const img = h('img', { alt: '', loading: 'lazy' }), q = h('i'), t = h('button.stk-shot', { onclick: () => { const i = opts.skip.indexOf(p.key); const now = set.photos.find((x) => x.key === p.key); if (now.ok === false) { toast(now.why); return; } if (i < 0) opts.skip.push(p.key); else opts.skip.splice(i, 1); drawPhotos(); } }, img, h('span.stk-q', q), h('small', p.name.replace(/\.[^.]+$/, '')));
        tiles.set(p.key, { t, img, q }); strip.append(t);
      }
      drawChoices();
    }
    let good = 0, out = 0;
    for (const p of set.photos) {
      const { t, img, q } = tiles.get(p.key), left = opts.skip.includes(p.key);
      if (p.ok != null && p.r && !img.src) img.src = p.thumb || `/api/stack/thumb/${p.key}`;
      t.className = 'stk-shot' + (p.ok === false ? ' bad' : left ? ' left' : '') + (p.key === set.best ? ' best' : '') + (p.ok == null ? ' wait' : '');
      q.style.width = `${Math.round((p.q || 0) * 100)}%`;
      const notes = [p.name]; if (p.ok === false) notes.push(p.why || 'Not used'); else { if (p.q != null) notes.push(`sharpness ${Math.round(p.q * 100)}%`); if (p.key === set.best) notes.push('the sharpest one'); if (p.clipped > .01) notes.push(`${Math.round(p.clipped * 100)}% blown out`); if (p.q != null) notes.push(left ? 'left out: click to bring it back' : 'click to leave it out'); }
      t.dataset.tip = notes.join(' · ');
      if (p.ok) good++; if (p.ok === false || left) out++;
    }
    counts.textContent = set.phase === 'reading' ? '' : `${good} of ${set.photos.length} lined up${out ? ` · ${out} left out` : ''}`;
    againBtn.hidden = set.phase !== 'ready' || !set.rev || same(opts, set.opts);
  }
  const same = (a, b) => ['scale', 'keep', 'local', 'reject'].every((k) => a[k] === b[k]) && [...a.skip].sort().join() === [...b.skip].sort().join();
  const pickOne = (list, get, put) => seg(list, get(), (v) => { put(v); drawPhotos(); });
  const tick = (key, label, tip) => { const b = h('button.btn.sm', { 'data-tip': tip, onclick: () => { opts[key] = !opts[key]; b.classList.toggle('on', opts[key]); drawPhotos(); } }, label); b.classList.toggle('on', opts[key]); return b; };
  function drawChoices() {
    clear(choices);
    choices.append(h('span.label', { 'data-tip': 'Handheld photos land between each other\'s pixels, so the stack can be bigger than any one of them. 2x suits most; 3x needs a lot of sharp photos' }, 'Size'), pickOne([[1, '1x'], [1.5, '1.5x'], [2, '2x'], [3, '3x']], () => opts.scale, (v) => { opts.scale = Number(v); }),
      h('span.label', { 'data-tip': 'The best photos are picked separately for every part of the moon. Fewer is sharper, more is cleaner' }, 'Use the best'), pickOne([[0, 'Auto'], [.25, '25%'], [.5, '50%'], [.75, '75%'], [1, 'All']], () => opts.keep, (v) => { opts.keep = Number(v); }),
      tick('local', 'Follow the air', 'Hot air bends each photo a little differently. This lines up every part of the moon on its own'), tick('reject', 'Skip planes', 'Leaves out planes, birds, satellites and hot pixels'));
  }
  async function again() {
    try { show(await api.post(`/api/stack/set/${set.id}/again`, opts)); } catch (e) { toast(e.message, 'err'); }
  }
  const photosCard = h('div.card', { hidden: true, dataset: { c: 'blue' } }, h('div.row.wrap', h('div.label', 'Photos'), counts, h('span.grow'), againBtn), strip, choices);

  // ---------------------------------------------------------------- viewer: stack / split / one photo, zoom and drag
  const busy = h('div.ir-busy'), imgA = h('img', { alt: 'The stacked moon', draggable: 'false' }), imgB = h('img', { alt: 'One photo', draggable: 'false' }), divider = h('div.ir-div');
  const tagA = h('span.stk-tag.r', 'Stack'), tagB = h('span.stk-tag.l', 'One photo');
  const stage = h('div.ir-stage.stk-stage', imgB, imgA, divider, tagB, tagA), frame = h('div.ir-frame', stage, busy), meta = h('div.small.soft.ir-meta');
  let compare = 'stack', split = 50, zoom = 1, at = [.5, .5];                // zoom 1 = the whole picture; at = the middle of the view
  const sideOf = () => Math.max(260, Math.min(frame.clientWidth || 600, window.innerHeight - 250));
  const want = () => Math.min(2400, Math.round(sideOf() * (window.devicePixelRatio || 1)));
  const full = () => (set && set.stats ? 2 * set.stats.r * (1 + mine().shape.space / 100) : 1000);
  const maxZoom = () => Math.max(2, 2 * full() / want());
  const crop = () => { const f = .5 / zoom; at = at.map((v) => Math.max(f, Math.min(1 - f, v))); return zoom <= 1.001 ? null : [at[0] - f, at[1] - f, at[0] + f, at[1] + f]; };
  function fit() { const s = `${sideOf()}px`; stage.style.width = s; stage.style.height = s; }
  const onSize = () => { if (!alive()) { window.removeEventListener('resize', onSize); return; } fit(); drawZoom(); refresh(250); refreshOne(250); };
  window.addEventListener('resize', onSize);
  const modeSeg = seg([['stack', 'Stack'], ['split', 'Split'], ['one', 'One photo']], compare, (v) => { compare = v; drawCompare(); refreshOne(); });
  const bareBtn = h('button.btn.sm' + (st.bareOne ? '.on' : ''), { 'data-tip': 'Show the sharpest raw from your batch straight from the camera, with none of your edits (only enlarged to line up), while the stack keeps them all: a true before and after', 'aria-pressed': String(!!st.bareOne),
    onclick: () => { st.bareOne = !st.bareOne; keep(); bareBtn.classList.toggle('on', st.bareOne); bareBtn.setAttribute('aria-pressed', String(st.bareOne)); drawCompare(); refreshOne(); } }, 'Photo as shot');
  function drawCompare() {
    stage.classList.toggle('split', compare === 'split');
    imgA.style.clipPath = compare === 'split' ? `inset(0 0 0 ${split}%)` : '';
    imgA.style.visibility = compare === 'one' ? 'hidden' : ''; imgB.style.visibility = compare === 'stack' ? 'hidden' : '';
    divider.style.left = `${split}%`; tagA.hidden = compare === 'one'; tagB.hidden = compare === 'stack'; bareBtn.style.display = compare === 'stack' ? 'none' : ''; tagB.textContent = st.bareOne ? 'Sharpest raw, as shot' : 'One photo, your edits'; tagA.style.visibility = compare === 'stack' ? 'hidden' : '';
  }
  const zoomText = h('span.mono.small.stk-zoom');
  const setZoom = (z, x = .5, y = .5) => {               // x, y = the spot in the view that stays put
    const was = zoom; zoom = Math.max(1, Math.min(maxZoom(), z)); at = [at[0] + (x - .5) * (1 / was - 1 / zoom), at[1] + (y - .5) * (1 / was - 1 / zoom)]; crop(); move(was); drawZoom(); refresh(120); refreshOne(120);
  };
  function drawZoom() { if (!set) return; const k = zoom * want() / full(); zoomText.textContent = `${Math.round(k * 100)}%`; stage.classList.toggle('zoomed', zoom > 1.001); }
  function view0() { zoom = 1; at = [.5, .5]; shot = null; for (const i of [imgA, imgB]) { i.removeAttribute('src'); i.style.transform = ''; } drawZoom(); }
  // until the new picture arrives, the old one is moved and stretched to where it belongs
  let shot = null;
  function move() {
    for (const i of [imgA, imgB]) { const s = i === imgA ? shot : shotB; if (!s) continue; const k = zoom / s.zoom; i.style.transform = `translate(${(.5 + (s.at[0] - at[0]) * zoom - .5 * k) * 100}%, ${(.5 + (s.at[1] - at[1]) * zoom - .5 * k) * 100}%) scale(${k})`; }
  }
  let shotB = null, held = null;
  const spot = (e) => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  stage.addEventListener('wheel', (e) => { if (!set) return; e.preventDefault(); setZoom(zoom * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .006), ...spot(e)); }, { passive: false });
  stage.addEventListener('dblclick', (e) => { const [x, y] = spot(e); if (zoom > 1.001) setZoom(1); else setZoom(full() / want(), x, y); });
  stage.addEventListener('pointerdown', (e) => {
    if (!set || e.button) return; const [x, y] = spot(e); stage.setPointerCapture(e.pointerId);
    held = compare === 'split' && (zoom <= 1.001 || Math.abs(x * 100 - split) < 4) ? { split: true } : { x, y, at: [...at] };
    if (held.split && Math.abs(x * 100 - split) > 4) { split = x * 100; drawCompare(); }
  });
  stage.addEventListener('pointermove', (e) => { if (!held) return; const [x, y] = spot(e); if (held.split) { split = Math.max(0, Math.min(100, x * 100)); drawCompare(); } else if (zoom > 1.001) { at = [held.at[0] - (x - held.x) / zoom, held.at[1] - (y - held.y) / zoom]; crop(); move(); refresh(90); refreshOne(90); } });
  const drop = () => { held = null; }; stage.addEventListener('pointerup', drop); stage.addEventListener('pointercancel', drop);

  async function picture(p, size, c) {
    if (api.render) return api.render({ id: set.id, params: p, size, crop: c });
    const r = await fetch('/api/stack/render', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: set.id, params: p, size, crop: c }) });
    if (!r.ok) { let m = 'The preview failed'; try { m = (await r.json()).error || m; } catch (e) { /* not JSON */ } throw new Error(m); }
    return URL.createObjectURL(await r.blob());
  }
  // one picture at a time: while one is being made only the newest wish is remembered
  function painter(img, make, done) {
    let timer = 0, running = false, again0 = false;
    const go = async () => {
      if (running) { again0 = true; return; }
      if (!set || !set.rev || !alive()) return;
      running = true; const id = set.id, z = zoom, a = [...at];
      try {
        const url = await make(crop());
        if (set && set.id === id) {
          const old = img.src; const pre = new Image(); pre.src = url; await pre.decode().catch(() => {});
          img.src = url; done({ zoom: z, at: a }); move(); if (old.startsWith('blob:')) URL.revokeObjectURL(old);
        } else URL.revokeObjectURL(url);
      } catch (e) { if (alive()) toast(e.message, 'err'); }
      running = false; if (again0) { again0 = false; go(); } else if (img === imgA) busy.classList.remove('on');
    };
    return (delay = 0) => { clearTimeout(timer); timer = setTimeout(() => { if (img === imgA) busy.classList.add('on'); go(); }, delay); };
  }
  const refresh = painter(imgA, (c) => picture(params(), want(), c), (s) => { shot = s; });
  const paintOne = painter(imgB, (c) => picture(params(st.bareOne ? { single: 1, plain: 1 } : { single: 1 }), want(), c), (s) => { shotB = s; });   // bareOne: the photo as shot, for before-and-after
  function refreshOne(d) { if (compare !== 'stack') paintOne(d); }

  // ---------------------------------------------------------------- what was measured
  const facts = h('div.stk-facts');
  function drawStats() {
    clear(facts); const s = set.stats; if (!s) return;
    const km = s.detail / (2 * s.r) * MOON_KM, n = Math.round(full());
    const f = (v, label, tip) => h('div', { 'data-tip': tip }, h('b.mono', v), h('span', label));
    facts.append(f(s.used, 'photos used', 'At the busiest spot; each part of the moon uses its own best ones'), f(`${s.cleaner.toFixed(1)}x`, 'cleaner', 'Grain compared with the sharpest single photo'),
      f(km ? `${km < 10 ? km.toFixed(1) : Math.round(km)} km` : '-', 'smallest detail', 'The smallest thing on the moon that two halves of your photos agree on, so it\'s really there'), f(`${n}`, 'pixels wide', 'The saved picture, with the sky around it'));
    const m = set.meta || {}, sh = m.shutter >= 1 ? `${m.shutter}s` : m.shutter ? `1/${Math.round(1 / m.shutter)}` : '';
    meta.textContent = [m.model, m.focal ? `${Math.round(m.focal)}mm` : '', m.aperture ? `f/${m.aperture}` : '', sh, m.iso ? `ISO ${m.iso}` : ''].filter(Boolean).join(' · ');
  }

  // ---------------------------------------------------------------- looks and sliders
  const looksBox = h('div'); let looksRun = 0;
  // your own presets: a look plus your changes, kept in Pluton's settings so every device has them
  const presets = () => (ctx.state.settings && ctx.state.settings.stack_presets) || [];
  const presetParams = (pr) => { const sh = { ...mine().shape }; for (const k of PSHAPE) sh[k] = pr.shape && k in pr.shape ? pr.shape[k] : SHAPE0[k]; return { ...(looks[pr.look] || looks[0] || { p: {} }).p, ...pr.p, ...sh }; };
  async function storePresets(list) { await api.post('/api/settings', { stack_presets: list }); ctx.state.settings = { ...(ctx.state.settings || {}), stack_presets: list }; }
  const pname = input('', { placeholder: 'Name this preset', maxlength: 40, 'aria-label': 'Preset name', onkeydown: (ev) => { if (ev.key === 'Enter') savePreset(); } });
  async function savePreset() {
    const name = pname.value.replace(/\s+/g, ' ').trim().slice(0, 40); if (!name) { toast('Give the preset a name first', 'bad'); pname.focus(); return; }
    const e = mine(), list = [...presets()], i = list.findIndex((x) => x.name.toLowerCase() === name.toLowerCase());
    if (i >= 0 && !(await confirmBox('Replace this preset?', `You already have a preset called “${list[i].name}”. Replace it with the settings you have now?`, 'Replace', false))) return;
    const shape = {}; for (const k of PSHAPE) shape[k] = e.shape[k] ?? SHAPE0[k];
    const pr = { name, look: e.look, p: { ...e.p }, shape }; if (i >= 0) list[i] = pr; else list.push(pr);
    try { await storePresets(list); } catch (err) { toast(err.message, 'bad'); return; }
    e.preset = name; keep(); pname.value = ''; drawLooks(); drawName(); toast(`Saved “${name}”`, 'ok');
  }
  async function dropPreset(pr) {
    if (!(await confirmBox('Delete this preset?', `“${pr.name}” will be gone from your presets. Pictures you've saved with it aren't touched.`))) return;
    try { await storePresets(presets().filter((x) => x.name !== pr.name)); } catch (err) { toast(err.message, 'bad'); return; }
    const e = mine(); if (e.preset === pr.name) { delete e.preset; keep(); } drawLooks(); drawName();
  }
  async function drawLooks() {
    const me = ++looksRun; let pt = [];
    const t = looks.map((l, k) => h('button.ir-look' + (mine().look === k && !mine().preset ? '.on' : ''), { 'data-tip': l.tip, onclick: () => { const e = mine(); e.look = k; e.p = {}; delete e.preset; keep(); t.forEach((x, i) => x.classList.toggle('on', i === k)); pt.forEach((x) => x.classList.remove('on')); drawSliders(); refresh(); refreshOne(); drawName(); } }, h('img', { alt: '' }), h('span', l.name)));
    const usePreset = (pr, b) => { const e = mine(); e.look = Math.min(pr.look, Math.max(0, looks.length - 1)); e.p = { ...pr.p }; for (const k of PSHAPE) e.shape[k] = pr.shape && k in pr.shape ? pr.shape[k] : SHAPE0[k]; e.preset = pr.name; keep();
      t.forEach((x) => x.classList.remove('on')); pt.forEach((x) => x.classList.toggle('on', x === b)); drawStats(); drawZoom(); drawSliders(); refresh(); refreshOne(); drawName(); };
    const mineP = presets(); pt = mineP.map((pr) => { const b = h('button.ir-look' + (mine().preset === pr.name ? '.on' : ''), { 'data-tip': `Your preset, from the ${(looks[pr.look] || {}).name || 'first'} look`, onclick: () => usePreset(pr, b) }, h('img', { alt: '' }), h('span', pr.name)); return b; });
    const real = looks.map((l, k) => [l, t[k]]).filter(([l]) => !l.creative).map(([, b]) => b), made = looks.map((l, k) => [l, t[k]]).filter(([l]) => l.creative).map(([, b]) => b);
    clear(looksBox); looksBox.append(h('div.stk-looks', ...real));
    if (made.length) looksBox.append(h('div.label.mt-s', { 'data-tip': 'Your real stacked detail, then color filters and light effects worked out with plain math on your own pixels. Nothing is generated or painted in' }, 'Creative'), h('div.stk-looks', ...made));
    looksBox.append(h('div.label.mt-s', { 'data-tip': 'Your own looks: the look you started from plus every change, Sky around, Keep my sky and the dark side. Rotate and Mirror stay with each photo' }, 'Your presets'),
      mineP.length ? h('div.stk-looks', ...mineP.map((pr, i) => h('div.stk-pwrap', pt[i], h('button.stk-pdel', { type: 'button', 'aria-label': `Delete ${pr.name}`, 'data-tip': 'Delete this preset', onclick: () => dropPreset(pr) }, icon('x', 11))))) : h('div.small.soft.mt-s', 'None yet. Set things up the way you like, name it below and save.'),
      h('div.row.mt-s.stk-psave', pname, h('button.btn.sm', { onclick: savePreset }, icon('plus', 13), 'Save preset')));
    for (let k = 0; k < pt.length; k++) { if (me !== looksRun || !alive()) return; try { const url = await picture(presetParams(mineP[k]), 220); if (me === looksRun) pt[k].firstChild.src = url; else URL.revokeObjectURL(url); } catch (e) { break; } }
    for (let k = 0; k < t.length; k++) { if (me !== looksRun || !alive()) return; try { const url = await picture(params({}, looks[k]), 220); if (me === looksRun) t[k].firstChild.src = url; else URL.revokeObjectURL(url); } catch (e) { return; } }
  }
  const sliderBox = h('div.ir-sliders');
  const say = (v, step, k = '') => k === 'starSeed' ? String(Math.round(v)) : (v > 0 ? '+' : '') + (step < 1 ? Number(v).toFixed(2) : Math.round(v));
  function drawSliders() {
    clear(sliderBox); const e = mine(), base = lookOf(e).p;
    for (const [group, list] of SLIDERS) {
      const resetGroup = () => { const x = mine(); for (const [k] of list) { if (SHAPE.includes(k)) x.shape[k] = SHAPE0[k]; else delete x.p[k]; } keep(); drawStats(); drawZoom(); drawSliders(); refresh(); refreshOne(); };
      sliderBox.append(h('div.row.mt-s.stk-sechead', h('div.label', group), h('span.grow'), h('button.stk-rs.all', { type: 'button', 'data-tip': `Put every ${group} setting back to the look's`, 'aria-label': `Reset ${group}`, onclick: resetGroup }, icon('refresh', 11), 'Reset')));
      for (const [k, label, min, max, step, tip] of list) {
        const shape = SHAPE.includes(k), def = shape ? SHAPE0[k] : base[k] ?? 0, bag = shape ? e.shape : e.p;
        const num = h('span.mono.small.ir-num'), r = h('input' + (k.endsWith('Hue') ? '.stk-hue' : ''), { type: 'range', min, max, step, value: bag[k] ?? def, 'aria-label': label });
        const put = (v) => { if (v === def && !shape) delete bag[k]; else bag[k] = v; num.textContent = k.endsWith('Hue') ? `${Math.round(v)}°` : say(v, step, k); keep(); if (k === 'space') { drawStats(); drawZoom(); } refresh(40); refreshOne(40); };
        num.textContent = say(bag[k] ?? def, step, k); if (k.endsWith('Hue')) num.textContent = `${Math.round(bag[k] ?? def)}°`;
        const rs = h('button.stk-rs', { type: 'button', 'data-tip': `Reset ${label}`, 'aria-label': `Reset ${label}`, onclick: (ev) => { ev.preventDefault(); r.value = def; put(def); mark(); } }, icon('refresh', 11));
        const mark = () => rs.classList.toggle('off', Number(r.value) === Number(def));
        r.oninput = () => { put(Number(r.value)); mark(); }; r.ondblclick = () => { r.value = def; put(def); mark(); }; mark();
        sliderBox.append(h('label.ir-sl.stk-sl', { 'data-tip': (tip ? `${tip}. ` : '') + 'Double-click or the arrow to reset' }, h('span', label), r, num, rs));
      }
      if (group === 'Stars') sliderBox.append(h('div.row.mt-s', h('button.btn.sm', { 'data-tip': 'A new random sky of stars (turns them on if they’re off)', onclick: () => { const x = mine(); x.p.starSeed = 2 + Math.floor(Math.random() * 9998); if (!((x.p.stars ?? lookOf(x).p.stars) > 0)) x.p.stars = 40; keep(); drawSliders(); refresh(); refreshOne(); } }, icon('refresh', 13), 'New stars')));
    }
    const flip = (k, label, tip) => { const b = h('button.btn.sm' + (e.shape[k] ? '.on' : ''), { 'data-tip': tip, onclick: () => { e.shape[k] = e.shape[k] ? 0 : 1; b.classList.toggle('on', !!e.shape[k]); keep(); refresh(); refreshOne(); } }, label); return b; };
    sliderBox.append(h('div.row.wrap.mt-s.stk-choices', flip('mirror', 'Mirror', 'Flips left and right'), flip('sky', 'Keep my sky', 'The sky you photographed instead of pure black'), h('span.grow'),
      h('button.btn.sm', { 'data-tip': 'Back to this look with nothing changed', onclick: () => { const x = mine(); x.p = {}; x.shape = { ...SHAPE0 }; keep(); drawStats(); drawSliders(); refresh(); refreshOne(); } }, icon('refresh', 13), 'Reset')));
  }

  // ---------------------------------------------------------------- save
  const kindBox = h('div.stk-kinds'), dirIn = input('', { onchange: () => { st.saveDir = dirIn.value.trim(); keep(); } }), nameIn = input('', { oninput: () => { nameIn.dataset.mine = '1'; } });
  const slug = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  function drawName() { if (!nameIn.dataset.mine) nameIn.value = `moon_${(set.meta.date || '').slice(0, 10).replace(/:/g, '-') || 'stack'}_${slug(mine().preset || lookOf(mine()).name)}`; }
  function drawKinds() { clear(kindBox); kindBox.append(...KINDS.map(([k, label, tip]) => h('button.btn.sm' + (st.kinds.includes(k) ? '.on' : ''), { 'data-tip': tip, 'aria-pressed': String(st.kinds.includes(k)), onclick: () => { st.kinds = st.kinds.includes(k) ? st.kinds.filter((x) => x !== k) : [...st.kinds, k]; keep(); drawKinds(); } }, st.kinds.includes(k) ? icon('check', 13) : null, label))); }
  function drawSave() { if (!dirIn.value) dirIn.value = st.saveDir || set.saveTo || ''; drawName(); drawKinds(); }
  async function pickDir() {
    if (picking) { toast('A window is already open (it may be behind Pluton)'); return; }
    picking = true; let r; try { r = await api.post('/api/stack/pick', { what: 'save', start: dirIn.value }); } catch (e) { toast(e.message, 'err'); } picking = false;
    if (r && r.path) { dirIn.value = r.path; st.saveDir = r.path; keep(); }
  }
  const saveBtn = h('button.btn.primary', { onclick: () => runSave() }, icon('download', 14), 'Save'), bar = h('div.dq-bar', h('i')), saveLog = h('div.dq-log');
  async function runSave(overwrite = false) {
    if (!st.kinds.length) { toast('Choose at least one kind of file', 'err'); return; }
    saveBtn.disabled = true; clear(saveLog); bar.firstChild.style.width = '0%';
    try {
      let j = await api.post('/api/stack/save', { id: set.id, params: params(), kinds: st.kinds, folder: dirIn.value.trim(), name: nameIn.value.trim(), overwrite });
      if (j.exists) { saveBtn.disabled = false; if (await confirmBox('Replace it?', `Already in that folder: ${j.exists.join(', ')}`, 'Replace')) runSave(true); return; }
      st.saveDir = dirIn.value.trim(); keep(); const id = j.id;
      while (alive() && j.running) { bar.firstChild.style.width = `${Math.max(6, (j.done + .4) / j.total * 100)}%`; await new Promise((r) => setTimeout(r, 400)); j = await api.get(`/api/stack/save/${id}`); }
      bar.firstChild.style.width = '100%';
      saveLog.append(...j.files.map((f) => h('div.dq-line.sum', `Saved ${f.split(/[\\/]/).pop()}`)), ...j.failed.map((f) => h('div.dq-line.bad', f)));
      if (j.files.length && !api.web) saveLog.append(h('div.row.mt-s', h('button.btn.sm', { onclick: () => api.post('/api/ir/reveal', { path: j.files[0] }).catch((e) => toast(e.message, 'err')) }, icon('folder', 13), 'Show in folder')));
      toast(j.failed.length ? 'Some files didn\'t save' : 'Saved', j.failed.length ? 'err' : 'ok');
    } catch (e) { saveLog.append(h('div.dq-line.bad', e.message)); toast(e.message, 'err'); }
    saveBtn.disabled = false;
  }

  // ---------------------------------------------------------------- layout
  const tip = (t, d) => h('div.stk-tip', h('b', t), h('span', d));
  const empty = h('div.card.ir-empty', { dataset: { c: 'blue' } });
  function drawEmpty() {
    clear(empty); empty.hidden = false; main.hidden = true; work.hidden = true; photosCard.hidden = true;
    empty.append(h('div.ir-dropzone.stk-start', icon('layers', 34), h('div.ir-big', 'Many moon photos in, one sharp moon out'),
      h('div.row.wrap.stk-mid', h('button.btn.primary', { disabled: !tool.ready, onclick: () => pick('folder') }, icon('folder', 14), 'Choose a folder'), h('button.btn', { disabled: !tool.ready, onclick: () => pick('files') }, 'Choose photos')),
      h('div.small.faint', { 'data-tip': 'Your raws are only read, never changed. Nothing leaves this computer.' }, 'Raws only: CR3 · CR2 · DNG · NEF · ARW')),
    h('div.label.mt', 'Shooting it handheld'),
    h('div.stk-tips', tip('Zoom in all the way', 'A bigger moon in the frame matters more than anything else.'), tip('1/1000 or faster, ISO 200, f/4', 'If the brightest part blinks white, go faster.'),
      tip('100 photos or more', 'Short bursts. Focus again every 20 or so.'), tip('Moon high up', 'Low moons shimmer. A half moon shows the most craters, a full moon the most color.')));
  }
  const main = h('div.ir-main', { hidden: true },
    h('div.card.ir-view', { dataset: { c: 'blue' } },
      h('div.row.wrap.ir-tools', modeSeg, bareBtn, h('span.grow'), h('button.btn.sm', { 'aria-label': 'Zoom out', onclick: () => setZoom(zoom / 1.6) }, '−'), zoomText, h('button.btn.sm', { 'aria-label': 'Zoom in', onclick: () => setZoom(zoom * 1.6) }, '+'), h('button.btn.sm.ghost', { onclick: () => setZoom(1) }, 'Fit'),
        h('button.btn.sm', { onclick: () => { set = null; polling++; drawEmpty(); } }, icon('folder', 13), 'New')),
      frame, facts, meta),
    h('div.stack', h('div.card', { dataset: { c: 'blue' } }, h('div.label', 'Look'), looksBox), h('div.card', { dataset: { c: 'blue' } }, h('div.label', 'Edit'), sliderBox),
      h('div.card', { dataset: { c: 'blue' } }, h('div.label', 'Save'), kindBox, api.web ? h('div.small.soft.mt-s', 'Saves to your Downloads.') : h('div.row.mt-s.ir-dir', field('Save into', dirIn), h('button.btn.sm', { onclick: pickDir }, icon('folder', 13), 'Change…')), h('div.mt-s', field('Name', nameIn)),
        h('div.row.mt-s', h('span.grow'), saveBtn), bar, saveLog)));
  for (const ev of ['dragover', 'drop']) view.addEventListener(ev, (e) => { if (![...(e.dataTransfer?.types || [])].includes('Files')) return; e.preventDefault(); if (ev !== 'drop') return; if (!api.drop) { toast('Use Choose a folder: raws are read where they are, not copied'); return; }
    api.drop(e.dataTransfer).then((r) => { if (alive() && r && r.groups) { if (r.groups.length === 1) open(r.groups[0].paths); else chooseGroup(r); } }, (err) => toast(err.message, 'err')); });
  clear(view); view.append(toolLine, status, empty, work, main, photosCard);
  drawTool(); drawCompare(); drawZoom(); drawEmpty(); fit();
  if ((tool.build || {}).running) pollBuild();
  if (tool.ready && st.last) api.get(`/api/stack/set/${st.last}`).then((s) => { if (alive() && !set) { show(s); fit(); } }, () => { st.last = ''; keep(); });
}
