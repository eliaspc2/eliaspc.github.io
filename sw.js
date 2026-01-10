const CACHE_NAME = "snowflake-v2";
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

// Install Service Worker and cache all assets
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            console.log("[Service Worker] Caching all assets");
            return cache.addAll(ASSETS);
        })
    );
});

// Activate and clean up old caches
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cache => {
                    if (cache !== CACHE_NAME) {
                        console.log("[Service Worker] Clearing old cache");
                        return caches.delete(cache);
                    }
                })
            );
        })
    );
});

// Fetch events - Cache-first strategy
self.addEventListener("fetch", event => {
    event.respondWith(
        caches.match(event.request).then(response => {
            return response || fetch(event.request);
        })
    );
});
