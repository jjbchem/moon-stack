// Moon Stack on the web: Pluton's Moon Stack page (pages/stacker.js, copied by build.py) on a page of its own.
import stacker from './pages/stacker.js';
import { api, settings } from './engine.js';

const view = document.getElementById('view');
const ctx = { head: { set: () => {} }, state: { settings: settings() } };
document.getElementById('mw-mode').textContent = api.threads
  ? `Using ${Math.min(16, navigator.hardwareConcurrency || 4)} threads.`
  : 'Running on one thread in this browser, so stacking is slower. Chrome, Edge and Firefox use every core.';
stacker(view, ctx).catch((e) => { view.textContent = `Moon Stack couldn't start: ${e.message}`; });
