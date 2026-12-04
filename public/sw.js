// Network pehle, taaki har naya deploy turant dikhe. Cache sirf offline ke liye.
const CACHE = "hostel-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.add("/")));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // Supabase (data, login) aur baaki bahari requests ko haath nahi lagate
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  const isPage = request.mode === "navigate";
  event.respondWith(
    fetch(request)
      .then((response) => {
        const isHtml = response.headers.get("content-type")?.includes("text/html");
        // Missing file ke badle aaya index.html asset ki jagah cache na ho
        if (response.ok && (isPage || !isHtml)) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((c) => c.put(isPage ? "/" : request, copy)));
        }
        return response;
      })
      .catch(async () => (await caches.match(isPage ? "/" : request)) || Response.error())
  );
});
