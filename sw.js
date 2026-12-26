const CACHE='engineering-toolbox-github-v30-originals';
const SHELL=['./qa/illustrations.html','./guide.js?v=3','./appearance.js?v=6','./design/figures.mjs','./design/','./design/index.html','./design/app.mjs','./design/model.mjs','./design/fluid.mjs','./design/ui.css','./forced-heatsink/calc.mjs','./spreading-resistance/calc.mjs','./appearance.js?v=8','./appearance.js?v=7','./','./index.html','./style.css','./app.js','./manifest.webmanifest','./toolbox-icon-180-v3.png','./toolbox-icon-192-v3.png','./toolbox-icon-512-v3.png','./favicon-v3.ico','./pcb-k-v2/index.html','./forced-heatsink/index.html','./spreading-resistance/index.html','./pcb-via-ipc/index.html','./heat-pipe/index.html'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('engineering-toolbox-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  event.respondWith(fetch(request, request.mode === 'navigate' || url.pathname.endsWith('/appearance.js') ? {cache:'no-cache'} : undefined).catch(async () => {
    const cache = await caches.open(CACHE);
    const exact = await cache.match(request);
    if (exact) return exact;
    if (request.mode !== 'navigate') return Response.error();

    const home = new URL('./', self.registration.scope);
    const homePage = new URL('index.html', home);
    const pcb = new URL('pcb-k-v2/', home);
    const pcbPage = new URL('index.html', pcb);
    if (url.pathname === home.pathname || url.pathname === homePage.pathname) {
      return (await cache.match(homePage.href)) || Response.error();
    }
    if (url.pathname === pcb.pathname || url.pathname === pcbPage.pathname) {
      return (await cache.match(pcbPage.href)) || Response.error();
    }
    return Response.error();
  }));
});
