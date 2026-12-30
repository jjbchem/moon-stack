// The download page: this computer's download first and its install steps shown, and the latest version from version.json.
(() => {
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const os = mac ? 'mac' : 'windows';
  const win = document.getElementById('mw-dl-win'), macBtn = document.getElementById('mw-dl-mac');
  if (mac) win.before(macBtn);
  (mac ? win : macBtn).classList.remove('primary');
  const steps = (which) => { for (const x of document.querySelectorAll('#install [data-os]')) x.hidden = which !== 'all' && x.dataset.os !== which; };
  steps(os);
  const other = document.createElement('button'); other.type = 'button'; other.className = 'btn sm';
  other.textContent = mac ? 'Show the Windows steps too' : 'Show the Mac steps too';
  other.onclick = () => { steps('all'); other.remove(); };
  document.querySelector('#install .mw-small').after(other);
  if (/Android|iPhone|iPad|Mobile/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform))) {
    const p = document.createElement('p'); p.className = 'ld-phone';
    p.textContent = "It's an app for Windows and Mac computers, not phones. Open this page on your computer to download it.";
    document.querySelector('.ld-hero .mw-dl').before(p);
  }
  fetch('version.json', { cache: 'no-store' }).then((r) => r.json()).then((j) => {
    document.getElementById('ld-version').textContent = `Version ${j.version}.`;
    const w = document.getElementById('mw-latest'); if (w) w.textContent = '';
  }).catch(() => {});
})();
