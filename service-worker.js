"use strict";

// Scope all cache keys and requests to this project, not other GitHub Pages sites.
const SCOPE = self.registration.scope;
const PREFIX = "pulse-meter-shell:" + SCOPE + ":";
const CACHE = PREFIX + "v2";
const url = name => new URL(name, SCOPE).href;
const INDEX = url("index.html");
const ASSETS = [
  INDEX, url("manifest.webmanifest"), url("pwa.js?v=2"),
  url("icon-180.png"), url("icon-192.png"), url("icon-512.png")
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(src => new Request(src, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function navigate(request) {
  // Prefer the current published version; fall back to the last cached app.
  const cache = await caches.open(CACHE);
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 4000);
  try {
    const response = await fetch(request, { cache: "no-cache", signal: abort.signal });
    if (response.ok && (response.headers.get("content-type") || "").includes("text/html")) {
      // Cache failure must not prevent normal online operation.
      try { await cache.put(INDEX, response.clone()); } catch {}
      return response;
    }
    return (await cache.match(INDEX)) || response;
  } catch {
    return (await cache.match(INDEX)) || new Response(
      "Pulse Meter has not finished its initial offline setup. Connect to the internet and open it again.",
      { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }
    );
  } finally {
    clearTimeout(timer);
  }
}

async function asset(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    try { await cache.put(request, response.clone()); } catch {}
  }
  return response;
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const target = new URL(request.url);
  const scope = new URL(SCOPE);
  if (target.origin !== scope.origin) return;
  if (request.mode === "navigate" &&
      (target.pathname === scope.pathname || target.pathname === new URL(INDEX).pathname)) {
    event.respondWith(navigate(request));
  } else if (ASSETS.includes(target.href)) {
    event.respondWith(asset(request));
  }
});
