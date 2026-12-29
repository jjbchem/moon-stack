// Shared helpers for every page. House rule (from Quazar): text always goes in through
// textContent, never innerHTML, so data can never become markup. Only the fixed icon set below
// is parsed as SVG markup.

export const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 20a1.9 1.9 0 0 0 3.4 0"/>',
  calendar: '<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  radar: '<circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19 5a10 10 0 0 1 0 14M5 19A10 10 0 0 1 5 5"/>',
  play: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M10 8.5v7l6-3.5z"/>',
  color: '<circle cx="9" cy="9" r="5"/><circle cx="15" cy="9" r="5"/><circle cx="12" cy="14.5" r="5"/>',
  rocket: '<path d="M12 2.5c3 2 4.5 5.5 4.5 9.5l-2 4h-5l-2-4c0-4 1.5-7.5 4.5-9.5z"/><circle cx="12" cy="9.5" r="1.6"/><path d="M7.5 12 5 15l2.5 1.5M16.5 12l2.5 3-2.5 1.5M10.5 18.5 12 21.5l1.5-3"/>',
  expand: '<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>',
  webcam: '<circle cx="12" cy="10" r="7"/><circle cx="12" cy="10" r="2.6"/><path d="M12 17v3M7.5 21h9"/>',
  camera: '<path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h2l1.5-2h6l1.5 2h2A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><circle cx="12" cy="13" r="3.8"/>',
  cross: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 7.5v9M7.5 12h9"/>',
  pill: '<rect x="2.6" y="8.2" width="18.8" height="7.6" rx="3.8" transform="rotate(-45 12 12)"/><path d="m8.6 8.6 6.8 6.8"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/>',
  wallet: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  spark: '<path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  sunset: '<path d="M17 18a5 5 0 0 0-10 0"/><path d="M12 9V2.5M4.2 10.2l1.4 1.4M2 18h2M20 18h2M18.4 11.6l1.4-1.4M23 22H1M16 5.5l-4 4-4-4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 12a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  gauge: '<path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/><circle cx="12" cy="16" r="1.3"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  split: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M12 4.5v15"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.6-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5L20 16M20 20v-4h-4"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  upload: '<path d="M12 20V9M7 13.5l5-5 5 5M5 4h14"/>',
  alert: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.01"/>',
  phone: '<path d="M5 3.5h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.6 6.6l1.4-2.3 4.5 1.8V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5z"/>',
  heart: '<path d="M12 20s-7.5-4.6-9.2-9.3A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 9.2 4.1C19.5 15.4 12 20 12 20z"/>',
  stethoscope: '<path d="M5 3.5v5a5 5 0 0 0 10 0v-5"/><path d="M10 13.5V16a4.5 4.5 0 0 0 9 0v-2"/><circle cx="19" cy="12" r="2"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  note: '<path d="M6 3.5h9l4 4V20a.5.5 0 0 1-.5.5h-12A.5.5 0 0 1 6 20z"/><path d="M14.5 3.5V8h4.5M9 12.5h6M9 16h4"/>',
  star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/>',
  chevL: '<path d="M14.5 6 8.5 12l6 6"/>',
  chevR: '<path d="M9.5 6l6 6-6 6"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
  attitude: '<circle cx="12" cy="12" r="9"/><path d="M3.3 13.6 20.7 10.4"/><path d="M6.5 12.2h3.2l2.3 2.2 2.3-2.2h3.2"/>',
  plane: '<path d="M21 15.5v-2l-8-5V4a1.5 1.5 0 0 0-3 0v4.5l-8 5v2l8-2.5V18l-2.5 2v1.5L11.5 20l4 1.5V20L13 18v-5z"/>',
  cloud: '<path d="M7 18.5h10.5a4 4 0 0 0 .6-8 6 6 0 0 0-11.6 1.6A3.3 3.3 0 0 0 7 18.5z"/>',
  bolt: '<path d="M13 2.5 4.5 13.5H11L10 21.5l8.5-11H12z"/>',
  sat: '<path d="m13 7 4 4-6 6-4-4z"/><path d="m7.5 9.5-3-3 2-2 3 3M14.5 16.5l3 3 2-2-3-3M13.5 13.5l2 2"/><path d="M4 20a6 6 0 0 1 0-6M7 20a3 3 0 0 1 0-3"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  unlock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 7.6-1.7"/>',
  drop: '<path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5z"/>',
  wind: '<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h7"/>',
  pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  turing: '<path d="M3.5 8.5c2-3 5-3 6.5-1s1 5 3.5 5.5 4-1.5 7-1"/><path d="M3.5 15.5c2.5-1.5 4.5-1 5.5.5s3.5 3 6 1.5 3.5-2 6-1.5"/><circle cx="7" cy="4.5" r="1.3"/><circle cx="17" cy="6.5" r="1.3"/><circle cx="12" cy="20" r="1.3"/>',
  synth: '<circle cx="12" cy="12" r="9"/><path d="M6 12c1.2-4.2 2.8-4.2 4 0s2.8 4.2 4 0 2.4-3.4 4-1.2"/>',
  siren: '<path d="M7 18v-5.5a5 5 0 0 1 10 0V18"/><path d="M4.5 21.5h15V18h-15zM12 2.5v2M4.6 5.6l1.4 1.4M19.4 5.6 18 7M2.5 12.5h2M19.5 12.5h2"/>',
  train: '<rect x="5.5" y="3" width="13" height="14" rx="3.5"/><path d="M5.5 10.5h13M9 21l1.5-4M15 21l-1.5-4"/><circle cx="9" cy="13.8" r=".9"/><circle cx="15" cy="13.8" r=".9"/>',
  ship: '<path d="M3 15.5 5 20h14l2-4.5H3z"/><path d="M6 15.5V10h12v5.5M9 10V6.5h6V10M12 6.5V3"/>',
  mainframe: '<rect x="9" y="9" width="6" height="6" rx="1.5"/><path d="M12 9V5M12 19v-4M9 12H5M19 12h-4"/><rect x="10" y="2" width="4" height="3" rx="1"/><rect x="10" y="19" width="4" height="3" rx="1"/><rect x="2" y="10" width="3" height="4" rx="1"/><rect x="19" y="10" width="3" height="4" rx="1"/>',
  layers: '<path d="m12 3.5 9 4.5-9 4.5-9-4.5z"/><path d="m3 12 9 4.5 9-4.5M3 16l9 4.5 9-4.5"/>',
  // Trauma Center emblem (filled)
  trauma: '<g fill="currentColor" stroke="none"><path d="M4.6 2v5l14.8 15v-5zM19.4 2v5L4.6 22v-5zM9.8 2h4.4v20H9.8z"/></g><path d="M10.3 11.2 12.8 8.7" stroke="#000" stroke-width=".7"/>',
};

// T-minus clock: T-DD:HH:MM:SS. Call el.tick() every second (pages already run a 1 s timer).
export function tminus(at, size = '') {
  const parts = [['DAYS'], ['HRS'], ['MIN'], ['SEC']].map(([l]) => { const b = h('b', '00'); return { b, el: h('div.sg', b, h('span', l)) }; });
  const p = h('span.p', 'T-');
  const el = h('div.tminus' + (size ? '.' + size : ''), p);
  parts.forEach((x, i) => { if (i) el.append(h('span.sep', ':')); el.append(x.el); });
  el.tick = () => {
    let ms = at - Date.now();
    const plus = ms < 0;
    ms = Math.abs(ms);
    const s = Math.floor(ms / 1000);
    const v = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
    v.forEach((n, i) => { parts[i].b.textContent = pad(n); });
    p.textContent = plus ? 'T+' : 'T-';
    el.classList.toggle('go', plus);
  };
  el.tick();
  return el;
}

// Compass words for a bearing in degrees
export function compass(deg) {
  if (deg === null || deg === undefined) return '';
  return ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'][Math.round(((deg % 360) + 360) % 360 / 22.5) % 16];
}

// Short local time for an ISO timestamp (UTC 'Z' or local)
export function clock(iso) { const d = parse(iso); return d ? timeOf(d) : ''; }

export function icon(name, size) {
  const t = document.createElement('template');
  const s = size ? ` width="${size}" height="${size}"` : '';
  t.innerHTML = `<svg viewBox="0 0 24 24"${s} fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  return t.content.firstChild;
}

// h('div.card.glow', {onclick, style, dataset, ...}, child, 'text', [more])
export function h(spec, attrs, ...kids) {
  const [tag, ...classes] = spec.split('.');
  const el = document.createElement(tag || 'div');
  if (classes.length) el.className = classes.join(' ');
  if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) {
    kids.unshift(attrs);
    attrs = null;
  }
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') {
      for (const [p, x] of Object.entries(v)) {   // CSS variables ('--fit') only stick through setProperty
        if (p.startsWith('--')) { if (x !== null && x !== undefined) el.style.setProperty(p, x); } else el.style[p] = x ?? '';
      }
    }
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k === 'class') el.className += (el.className ? ' ' : '') + v;
    else if (k in el && k !== 'list' && k !== 'type' && typeof v !== 'string') el[k] = v;
    else if (k === 'value' || k === 'checked' || k === 'selected') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids);
  return el;
}

function add(el, kids) {
  for (const k of kids) {
    if (k === null || k === undefined || k === false) continue;
    if (Array.isArray(k)) add(el, k);
    else el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
}

export function clear(el) { while (el.firstChild) el.firstChild.remove(); return el; }

// ------------------------------------------------------------ API

async function call(method, url, body) {
  const r = await fetch(url, {
    method, headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = {};
  try { data = await r.json(); } catch (e) { /* not JSON */ }
  if (!r.ok) throw new Error(data.error || `Request failed (${r.status})`);
  return data;
}
export const api = {
  get: (url) => call('GET', url),
  post: (url, body) => call('POST', url, body || {}),
  list: async (table, q = {}) => (await call('GET', `/api/t/${table}?` + new URLSearchParams(q))).rows,
  save: async (table, row) => (await call('POST', `/api/t/${table}`, row)).row,
  del: (table, id) => call('POST', `/api/t/${table}/${id}/delete`, {}),
};

// Typing guard: pages that redraw themselves on a timer, and reloads after an update, wait while you're typing or
// have text in a field you haven't sent yet (a field you typed in keeps that until it's emptied or the page changes).
const EDITABLE = 'input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]):not([type=color]):not([type=file]),textarea,select';
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t && t.nodeType === 1 && (t.matches(EDITABLE) || t.isContentEditable)) t.dataset.dirty = '1';
}, true);
export function busyTyping(root = document) {
  const a = document.activeElement;
  if (a && a !== document.body && (a.matches(EDITABLE) || a.isContentEditable)) return true;
  for (const el of root.querySelectorAll('[data-dirty="1"]')) {
    const v = el.isContentEditable ? el.textContent : el.value;
    if (el.isConnected && String(v || '').trim()) return true;
  }
  return false;
}
// Reload the page as soon as nobody is typing (checks every 2 seconds).
export function reloadWhenIdle(delay = 0) {
  setTimeout(function again() { if (busyTyping()) { setTimeout(again, 2000); return; } location.reload(); }, delay);
}

// Poll an AI job until it ends. onStep(text) is called with progress words.
export async function pollJob(id, onStep, every = 2500) {
  for (;;) {
    const j = await api.get(`/api/ai/job/${id}`);
    if (onStep) onStep(j.step || 'Working', j);
    if (j.status === 'done') return j.result;
    if (j.status === 'failed') throw new Error(j.error || 'The AI job failed.');
    await new Promise((r) => setTimeout(r, every));
  }
}

// ------------------------------------------------------------ feedback

let toastTimer;
export function toast(msg, kind = 'info') {
  const t = document.getElementById('toast');
  t.className = 'toast show ' + (kind === 'ok' ? 'ok' : kind === 'err' ? 'err' : '');
  t.querySelector('span').textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), kind === 'err' ? 6000 : 2400);
}

// Hand a file you made (a recording, a picture) to the browser's downloads
export function saveFile(blob, name, said = 'Saved to Downloads') {
  const url = URL.createObjectURL(blob), a = h('a', { href: url, download: name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); toast(said, 'ok');
}

export function modal(title, body, actions = [], opts = {}) {
  const close = () => { scrim.remove(); document.removeEventListener('keydown', onKey); if (opts.onClose) opts.onClose(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  const acts = h('div.acts', actions.map((a) => h('button.btn' + (a.primary ? '.primary' : '') + (a.danger ? '.danger' : ''),
    { onclick: async (e) => { if (a.onclick) { const keep = await a.onclick(e, close); if (keep === true) return; } close(); } }, a.label)));
  const box = h('div.modal' + (opts.wide ? '.lg' : ''), h('h2', title), body, actions.length ? acts : null);
  const scrim = h('div.scrim', { onmousedown: (e) => { if (e.target === scrim) close(); } }, box);
  document.body.append(scrim);
  document.addEventListener('keydown', onKey);
  setTimeout(() => { const f = box.querySelector('input, textarea, select'); if (f) f.focus(); }, 30);
  return close;
}

export function confirmBox(title, text, yes = 'Delete', danger = true) {
  return new Promise((res) => {
    modal(title, h('p.soft', text), [
      { label: 'Cancel', onclick: () => res(false) },
      { label: yes, primary: !danger, danger, onclick: () => res(true) },
    ], { onClose: () => res(false) });
  });
}

export function working(text) {
  const span = h('span', text);
  const el = h('div.working', h('span.spin'), span);
  el.set = (t) => { span.textContent = t; };
  return el;
}

export function empty(iconName, title, sub, action) {
  return h('div.empty', icon(iconName), h('div.t', title), sub ? h('div.small', sub) : null,
    action ? h('div.mt', action) : null);
}

// ------------------------------------------------------------ formatting

export const pad = (n) => String(n).padStart(2, '0');
export function todayISO(d = new Date()) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
export function nowLocal(d = new Date()) { return `${todayISO(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; }
export function parse(s) {
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
  const d = new Date(s);
  return isNaN(d) ? null : d;
}
export function t12(hhmm) {
  if (!hhmm) return '';
  let [hh, mm] = hhmm.split(':').map(Number);
  const ap = hh >= 12 ? 'PM' : 'AM';
  hh = hh % 12 || 12;
  return `${hh}:${pad(mm)} ${ap}`;
}
export function timeOf(d) { return t12(`${pad(d.getHours())}:${pad(d.getMinutes())}`); }
export function dayName(s, opts = {}) {
  const d = typeof s === 'string' ? parse(s) : s;
  if (!d) return '';
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const dd = new Date(d); dd.setHours(0, 0, 0, 0);
  const diff = Math.round((dd - t) / 86400000);
  if (!opts.full) {
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    if (diff === -1) return 'Yesterday';
  }
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', ...(opts.year ? { year: 'numeric' } : {}) });
}
export function when(s) {
  const d = parse(s);
  if (!d) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return dayName(d);
  return `${dayName(d)} ${timeOf(d)}`;
}
export function ago(s) {
  const d = parse(s);
  if (!d) return '';
  const m = Math.round((Date.now() - d) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 60 * 24) return `${Math.round(m / 60)} h ago`;
  if (m < 60 * 24 * 7) return `${Math.round(m / 1440)} d ago`;
  return dayName(d);
}
export function until(d) {
  const ms = d - Date.now();
  if (ms <= 0) return 'now';
  const m = Math.floor(ms / 60000), dd = Math.floor(m / 1440), hh = Math.floor((m % 1440) / 60), mm = m % 60;
  if (dd > 0) return `${dd}d ${hh}h`;
  if (hh > 0) return `${hh}h ${pad(mm)}m`;
  return `${mm}m ${pad(Math.floor((ms % 60000) / 1000))}s`;
}
export function money(n, cents = true) {
  if (n === null || n === undefined || n === '') return '—';
  const v = Number(n);
  const s = Math.abs(v).toLocaleString(undefined, { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
  return (v < 0 ? '−$' : '$') + s;
}
export function bytes(n) {
  if (!n) return '';
  const u = ['B', 'KB', 'MB', 'GB', 'TB']; let i = 0;
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(n >= 10 || i === 0 ? 0 : 1)} ${u[i]}`;
}
export function fileToDataURL(file) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
}
// Shrink a photo before sending it (keeps AI reads quick and the database small).
export function shrinkImage(file, max = 1600, q = 0.88) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      res(c.toDataURL('image/jpeg', q));
      URL.revokeObjectURL(img.src);
    };
    img.onerror = rej;
    img.src = URL.createObjectURL(file);
  });
}

// Simple field builders
export function field(label, input, tip) {
  return h('label.f', h('span', label, tip ? h('span.faint', { 'data-tip': tip }, 'ⓘ') : null), input);
}
export function input(value, attrs = {}) { return h('input', { value: value ?? '', ...attrs }); }
export function textarea(value, attrs = {}) { const t = h('textarea', attrs); t.value = value ?? ''; return t; }
export function select(value, options, attrs = {}) {
  const s = h('select', attrs, options.map((o) => {
    const [v, l] = Array.isArray(o) ? o : [o, o];
    return h('option', { value: v }, l);
  }));
  s.value = value ?? (options[0] && (Array.isArray(options[0]) ? options[0][0] : options[0]));
  return s;
}
export function seg(options, value, onchange) {
  const el = h('div.seg');
  const draw = (v) => {
    clear(el);
    options.forEach((o) => {
      const [val, lab] = Array.isArray(o) ? o : [o, o];
      el.append(h('button' + (val === v ? '.on' : ''), { type: 'button', onclick: () => { el.value = val; draw(val); onchange && onchange(val); } }, lab));
    });
  };
  el.value = value; draw(value);
  return el;
}

// Tiny Markdown to DOM (headings, bullets, bold, italics, links). Never uses innerHTML.
export function markdown(md) {
  const root = h('div');
  let list = null;
  const inline = (text) => {
    const out = [];
    const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\((https?:[^)]+)\))/g;
    let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push(text.slice(last, m.index));
      if (m[2]) out.push(h('strong', m[2]));
      else if (m[3]) out.push(h('em', m[3]));
      else out.push(h('a', { href: m[5], target: '_blank', rel: 'noopener' }, m[4]));
      last = re.lastIndex;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
  };
  for (const raw of (md || '').split(/\r?\n/)) {
    const line = raw.trimEnd();
    const hm = line.match(/^(#{1,3})\s+(.*)$/);
    const lm = line.match(/^\s*[-*•]\s+(.*)$/);
    if (lm) {
      if (!list) { list = h('ul'); root.append(list); }
      list.append(h('li', inline(lm[1])));
      continue;
    }
    list = null;
    if (hm) root.append(h('h' + hm[1].length, inline(hm[2])));
    else if (line.trim()) root.append(h('p', inline(line)));
  }
  return root;
}

// Inline SVG bar chart: data = [{label, values:[...]}], colors per series
export function barChart(data, colors, { height = 180, fmt = (v) => v } = {}) {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 640, H = height, padL = 46, padB = 22, padT = 8;
  const max = Math.max(1, ...data.flatMap((d) => d.values)) * 1.1;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'chart');
  const mk = (tag, a) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const g = mk('g', { class: 'grid' });
  for (let i = 0; i <= 3; i++) {
    const y = padT + (H - padT - padB) * (1 - i / 3);
    g.append(mk('line', { x1: padL, x2: W, y1: y, y2: y }));
    const t = mk('text', { x: padL - 6, y: y + 3, 'text-anchor': 'end' }); t.textContent = fmt(max * i / 3); g.append(t);
  }
  svg.append(g);
  const bw = (W - padL) / data.length;
  const n = data[0] ? data[0].values.length : 1;
  data.forEach((d, i) => {
    d.values.forEach((v, j) => {
      const bh = (H - padT - padB) * (v / max);
      const w = Math.max(2, (bw * 0.7) / n);
      const x = padL + i * bw + bw * 0.15 + j * w;
      const r = mk('rect', { x, y: H - padB - bh, width: w - 1, height: Math.max(0, bh), rx: 3, fill: colors[j] });
      const tt = mk('title', {}); tt.textContent = `${d.label}: ${fmt(v)}`; r.append(tt);
      svg.append(r);
    });
    const t = mk('text', { x: padL + i * bw + bw / 2, y: H - 6, 'text-anchor': 'middle' }); t.textContent = d.label; svg.append(t);
  });
  return svg;
}
