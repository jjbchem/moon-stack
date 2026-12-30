// The site once needed a service worker (for the in-browser engine). It's a plain download page now, so a visitor's old
// worker updates to this one, which takes itself away and reloads the page.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.registration.unregister().then(() => self.clients.matchAll()).then((cs) => cs.forEach((c) => c.navigate(c.url)))));
