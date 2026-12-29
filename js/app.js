// Moon Stack on the web: Pluton's Moon Stack page (pages/stacker.js, copied by build.py) on a page of its own.
import stacker from './pages/stacker.js';
import { api, settings, notice } from './engine.js';

const view = document.getElementById('view');
if (notice) { const n = document.createElement('div'); n.className = 'mw-notice'; n.textContent = notice; view.before(n); }
const ctx = { head: { set: () => {} }, state: { settings: settings() } };
document.getElementById('mw-mode').textContent = api.threads
  ? `Using ${Math.min(16, navigator.hardwareConcurrency || 4)} threads.`
  : 'Running on one thread in this browser, so stacking is slower. Chrome, Edge and Firefox use every core.';
stacker(view, ctx).catch((e) => { view.textContent = `Moon Stack couldn't start: ${e.message}`; });
