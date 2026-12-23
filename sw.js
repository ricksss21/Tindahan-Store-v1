// Offline-first: everything is saved on the phone the first time the game opens (needs internet once).
// After that the game opens and plays with Wi-Fi and mobile data turned off.
// If you add a file (song, image), list it in FILES below, or it is saved the first time it is used.
const CACHE = "tindahan-v15";
const FILES = ["./", "index.html", "rate.html", "assets/tindahanstorelogo.png", "manifest.webmanifest", "css/base.css", "css/screens.css", "css/game.css", "css/cute.css", "js/config.js", "js/util.js", "js/state.js", "js/audio.js", "js/portraits.js", "js/storefront.js", "js/screens.js", "js/game.js", "js/main.js", "assets/audio/carefree.mp3", "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/maskable-512.png", "assets/images/products/noodles.png", "assets/images/shop/luckycat.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => Promise.allSettled(FILES.map((f) => c.add(f)))).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

// cached copy first (works offline), then refresh the cache quietly when online
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      let res = await cache.match(req.url, { ignoreSearch: true });
      if (res) {
        e.waitUntil(fetch(req.url).then((n) => n.ok && cache.put(req.url, n)).catch(() => {}));
      } else {
        try {
          res = await fetch(req.url);
          if (res.ok) cache.put(req.url, res.clone());
        } catch (err) {
          res = req.mode === "navigate" ? await cache.match("index.html") : Response.error();
        }
      }
      // audio asks for byte ranges: answer them from the saved file
      const range = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || "");
      if (range && res.status === 200) {
        const buf = await res.arrayBuffer();
        const start = +range[1] || 0;
        const end = range[2] ? +range[2] : buf.byteLength - 1;
        return new Response(buf.slice(start, end + 1), {
          status: 206,
          headers: { "Content-Type": res.headers.get("Content-Type") || "audio/mpeg", "Content-Range": `bytes ${start}-${end}/${buf.byteLength}`, "Content-Length": end - start + 1 },
        });
      }
      return res;
    })(),
  );
});
