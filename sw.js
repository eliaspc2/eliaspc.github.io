const CACHE_NAME = "snowflake-v3";
const ASSETS = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./manifest.json",
    "./core/router.js",
    "./core/store.js",
    "./core/calculations.js",
    "./core/promptBuilder.js",
    "./pages/page1-structure.js",
    "./pages/page2-context.js",
    "./pages/page3-stories.js",
    "./pages/page4-sinopses.js",
    "./pages/page5-posts.js",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];

// 1) Forçar ativação imediata do novo Service Worker
self.addEventListener("install", event => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(ASSETS);
        })
    );
});

// 2) + 3) Tomar controlo imediato e Versionar o cache
self.addEventListener("activate", event => {
    event.waitUntil(
        Promise.all([
            self.clients.claim(),
            caches.keys().then(keys =>
                Promise.all(
                    keys
                        .filter(key => key !== CACHE_NAME)
                        .map(key => caches.delete(key))
                )
            )
        ])
    );
});

// 4) Estratégia Network-first para garantir atualizações imediatas
self.addEventListener("fetch", event => {
    event.respondWith(
        fetch(event.request)
            .then(response => {
                // Se recebermos uma resposta válida, clonamos e guardamos no cache
                if (!response || response.status !== 200 || response.type !== 'basic') {
                    return response;
                }
                const responseClone = response.clone();
                caches.open(CACHE_NAME).then(cache => {
                    cache.put(event.request, responseClone);
                });
                return response;
            })
            .catch(() => {
                // Em caso de falha de rede (offline), tenta o cache
                return caches.match(event.request);
            })
    );
});
