// One copy of Moon Stack's engine (moonstack/src as WebAssembly) in its own thread. The page sends it the same words Pluton's
// server gives pluton_moon (read / align / stack / render / looks) and moves files in and out of its memory. Photos are lent
// to it read-only (WORKERFS): nothing is uploaded anywhere.
let mod = null, last = null, cur = 0, mounts = 0, said = [];   // said: the engine's own last error lines

function line(t) {
  let d; try { d = JSON.parse(t); } catch (e) { return; }
  if (d && 'step' in d) postMessage({ id: cur, step: d });
  else last = d;
}

async function boot(flavour) {
  const { default: createMoon } = await import(`./moon-${flavour}.js`);
  mod = await createMoon({ print: line, printErr: (t) => { said.push(String(t)); if (said.length > 8) said.shift(); } });
  for (const d of ['/work', '/in', '/map']) mod.FS.mkdir(d);
}

function mkdirs(path) {
  const parts = path.split('/').filter(Boolean); let p = '';
  for (const x of parts.slice(0, -1)) { p += '/' + x; try { mod.FS.mkdir(p); } catch (e) { /* there */ } }
}

const ops = {
  boot: async ({ flavour }) => { await boot(flavour); return { ok: 1, threads: flavour === 'mt' }; },
  // A failure the engine can't catch (abort, a trap) leaves it unusable: dead tells the page to start a fresh one.
  run: ({ args }) => {
    last = null; said = [];
    try { mod.callMain(args); } catch (e) {
      if (e && e.name === 'ExitStatus') return last || { ok: 0, error: 'The engine stopped unexpectedly.' };
      let why = String(e && e.message || e), dead = true;
      if (typeof WebAssembly.Exception === 'function' && e instanceof WebAssembly.Exception && mod.getExceptionMessage) { try { why = mod.getExceptionMessage(e).filter(Boolean).join(': '); dead = false; } catch (x) { /* keep it */ } }
      const all = [why, ...said].join(' ');
      if (/bad_alloc|out of memory|OOM|enlarge memory|Cannot allocate|RangeError: Array buffer/i.test(all)) return { ok: 0, dead, memory: true, error: 'The browser ran out of memory for this. Try a smaller Size, or fewer photos. The Moon Stack app (Get the app, top right) has no such limit.' };
      const words = said.filter((t) => /\w/.test(t)).slice(-2).join(' ').replace(/Build with -sASSERTIONS.*$/, '').trim();
      return { ok: 0, dead, error: `The engine stopped: ${words || why}` };
    }
    return last || { ok: 0, dead: true, error: 'The engine stopped unexpectedly (the browser may be short of memory).' };
  },
  mem: () => (mod.HEAP8 ? mod.HEAP8.buffer.byteLength : 0),
  // the cut photos, lent read-only at /cuts/<key>.mrw (kept in the page as Blobs, so they take no room in the engine)
  cuts: ({ blobs }) => { try { mod.FS.unmount('/cuts'); } catch (e) { /* not yet */ } try { mod.FS.mkdir('/cuts'); } catch (e) { /* there */ } mod.FS.mount(mod.WORKERFS, { blobs }, '/cuts'); return {}; },
  // a photo the user chose, lent read-only at /in/<n>/<name>
  mount: ({ file }) => { const dir = `/in/${++mounts}`; mod.FS.mkdir(dir); mod.FS.mount(mod.WORKERFS, { files: [file] }, dir); return { path: `${dir}/${file.name}`, dir }; },
  unmount: ({ dir }) => { try { mod.FS.unmount(dir); mod.FS.rmdir(dir); } catch (e) { /* gone */ } return {}; },
  put: ({ path, data }) => { mkdirs(path); mod.FS.writeFile(path, new Uint8Array(data)); return {}; },
  get: ({ path }) => mod.FS.readFile(path),
  rm: ({ paths }) => { for (const p of paths) { try { mod.FS.unlink(p); } catch (e) { /* not there */ } } return {}; },
  has: ({ path }) => { try { mod.FS.stat(path); return true; } catch (e) { return false; } },
};

onmessage = async (e) => {
  const { id, op } = e.data;
  try {
    cur = id;
    const r = await ops[op](e.data);
    if (r instanceof Uint8Array) postMessage({ id, result: r }, [r.buffer]); else postMessage({ id, result: r });
  } catch (err) {
    postMessage({ id, error: String(err && err.message || err) });
  }
};
