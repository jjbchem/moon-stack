// The engine uses every core only when the page is "cross-origin isolated", which needs two response headers GitHub Pages
// can't send. sw.js adds them; the first visit loads once more so it can. Without it everything still works, more slowly.
(function () {
  if (window.crossOriginIsolated || !window.isSecureContext || !('serviceWorker' in navigator)) return;
  var tried = false; try { tried = sessionStorage.getItem('moonstack.coi') === '1'; } catch (e) { /* private window */ }
  navigator.serviceWorker.register('sw.js').then(function (reg) {
    if (tried) return;
    var go = function () { try { sessionStorage.setItem('moonstack.coi', '1'); } catch (e) { /* private window */ } location.reload(); };
    if (navigator.serviceWorker.controller) go();
    else navigator.serviceWorker.addEventListener('controllerchange', go);
  }).catch(function () {});
})();
