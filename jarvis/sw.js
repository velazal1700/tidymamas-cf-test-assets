const base = new URL('.', self.location.href);
const cachePrefix = 'jarvis-demo:' + base.pathname + ':';
const cacheName = cachePrefix + 'v40-activation-center';
const entry = new URL('index.html', base).href;
const assets = [
  '.', 'index.html', 'style.css', 'scenes.css', 'app.js', 'data.js', 'demo-data.js', 'scenes.js', 'orbit-sectors.js', 'orbit-sectors.css', 'orbit-bridge-feeds.js', 'orbit-system.js', 'orbit-system.css', 'orbit-theme.css', 'core-desktop.css', 'core-desktop.js', 'orbit-station.css', 'orbit-owner-bridge.js', 'orbit-workbench.js', 'orbit-specialized.js', 'orbit-activation.js', 'orbit-instruments.js', 'orbit-workbench.css',
  '../brand/tidymamas-logo.png', 'hud/cleveland-atlas-reference.webp', 'hud/orbit-command-station.webp', 'hud/cleveland-command.webp', 'hud/cleveland-business.webp', 'hud/cleveland-aerial-background.webp',
  ...['operations','human','capital','life','nexus','terrain'].map(name => 'hud/orbit-' + name + '.webp'),
  ...['j', 'b'].flatMap(group => [1, 2, 3, 4, 5].map(index => 'hud/' + group + index + '.webp'))
].map(path => new URL(path, base).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key =>
    key !== cacheName && (key.startsWith(cachePrefix) || (base.pathname === '/' && key.startsWith('jarvis-demo-v')))
  ).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== base.origin) return;
  const shellNavigation=event.request.mode==='navigate' && (url.pathname===base.pathname || url.pathname===new URL('index.html',base).pathname);
  if(!shellNavigation && !assets.includes(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(event.request);
      if (response.ok) {
        await cache.put(event.request, response.clone()).catch(() => {});
        return response;
      }
      if (response.status < 500 && response.status !== 429) return response;
      return await cache.match(event.request) || response;
    } catch {
      return await cache.match(event.request, {ignoreSearch:true})
        || (event.request.mode === 'navigate' ? await cache.match(entry) : undefined)
        || Response.error();
    }
  })());
});
