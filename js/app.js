// Pluton Lunar Stacker on the web: Pluton's Moon Stack page (pages/stacker.js, copied by build.py) on a page of its own. The same
// files run in the downloadable app (moonapp/), where NATIVE says which version this is and updates are checked for.
import stacker from './pages/stacker.js';
import { api, settings, notice, NATIVE } from './engine.js';

const $ = (id) => document.getElementById(id), view = $('view');
const SITE = 'https://jjbchem.github.io/moon-stack/';
const os = NATIVE ? NATIVE.os : /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? 'mac' : 'windows';
const newer = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const banner = (node) => { node.classList.add('mw-notice'); view.before(node); };

if (notice) banner(el('div', '', notice));

// the app panel: this computer's steps, with the other system's a click away
const dlg = $('mw-app');
function showSteps(which) { for (const x of dlg.querySelectorAll('[data-os]')) x.hidden = which !== 'all' && x.dataset.os !== which; }
const other = el('button', 'btn sm', os === 'mac' ? 'Show the Windows steps too' : 'Show the Mac steps too');
other.type = 'button'; other.onclick = () => { showSteps('all'); other.remove(); };
dlg.querySelector('.mw-small').after(other);
function showApp() { showSteps(os); dlg.showModal(); }
$('mw-get').onclick = showApp;

// the shooting guide: from the header, and from the short tips on the empty page
const guide = $('mw-guide');
const showGuide = () => { guide.showModal(); guide.scrollTop = 0; };
$('mw-how').onclick = showGuide;
new MutationObserver(() => {
  const tips = view.querySelector('.stk-tips');
  if (!tips || tips.nextElementSibling?.classList.contains('mw-guide-link')) return;
  const b = el('button', 'btn sm mw-guide-link', 'Full guide: how to shoot the moon'); b.type = 'button'; b.onclick = showGuide;
  tips.after(b);
}).observe(view, { childList: true, subtree: true });

async function latest() {
  try { const r = await fetch(NATIVE ? `${SITE}version.json` : 'version.json', { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch (e) { return null; }
}

if (NATIVE) {
  $('mw-sub').textContent = 'Many raws of the moon in, one sharp moon out. Running right on this computer: your photos never leave it.';
  $('mw-get').textContent = 'App & updates';
  document.querySelector('.mw-head h1').after(el('span', 'mw-ver', `version ${NATIVE.version}`));
  $('mw-mode').textContent = `Pluton Lunar Stacker app ${NATIVE.version}, using all ${NATIVE.cores} cores.`;
  latest().then((j) => {
    if (!j) { $('mw-latest').textContent = `You have version ${NATIVE.version}. (Couldn't check for a newer one: no internet?)`; return; }
    if (!newer(j.version, NATIVE.version)) { $('mw-latest').textContent = `You have the latest version, ${NATIVE.version}.`; return; }
    $('mw-latest').textContent = `Version ${j.version} is out; you have ${NATIVE.version}.`;
    const b = el('div', 'mw-update');
    b.append(el('b', '', `Pluton Lunar Stacker ${j.version} is out`), el('span', '', ` (you have ${NATIVE.version}). ${j.notes || ''}`));
    const dl = el('a', 'btn sm primary', os === 'mac' ? 'Download for Mac' : 'Download for Windows');
    dl.href = (os === 'mac' ? j.mac : j.windows) || $(os === 'mac' ? 'mw-dl-mac' : 'mw-dl-win').href; dl.rel = 'noopener';
    const how = el('button', 'btn sm', 'How to update'); how.type = 'button';
    how.onclick = () => { showApp(); [...dlg.querySelectorAll('h3')].at(-1).scrollIntoView(); };
    b.append(dl, how); banner(b);
  });
} else {
  $('mw-mode').textContent = api.threads
    ? `Using ${Math.min(16, navigator.hardwareConcurrency || 4)} threads.`
    : 'Running on one thread in this browser, so stacking is slower. Chrome, Edge and Firefox use every core.';
  latest().then((j) => { if (j) $('mw-latest').textContent = `Latest version: ${j.version}.`; });
}

const ctx = { head: { set: () => {} }, state: { settings: settings() } };
stacker(view, ctx).catch((e) => { view.textContent = `Pluton Lunar Stacker couldn't start: ${e.message}`; });
