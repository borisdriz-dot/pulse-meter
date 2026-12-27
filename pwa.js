"use strict";

(() => {
  const label = document.getElementById("offlineStatus");
  const scope = new URL("./", document.baseURI).href;
  const cacheName = "pulse-meter-shell:" + scope + ":v3";
  const assets = ["index.html", "manifest.webmanifest", "pwa.js?v=3",
    "icon-180.png", "icon-192.png", "icon-512.png"].map(name => new URL(name, scope).href);
  if (!("serviceWorker" in navigator) || !("caches" in window)) {
    label.textContent = "Offline mode unavailable in this browser";
    return;
  }

  // Only announce readiness after the worker controls this page and all assets exist.
  async function refresh() {
    try {
      if (!navigator.serviceWorker.controller) {
        label.textContent = "Preparing offline mode…";
        return false;
      }
      const cache = await caches.open(cacheName);
      const matches = await Promise.all(assets.map(asset => cache.match(asset)));
      if (matches.every(Boolean)) {
        label.textContent = navigator.onLine ? "Offline ready • PWA v3" : "Offline mode • PWA v3";
        label.style.color = "#22c55e";
        return true;
      }
    } catch {}
    label.style.color = "#eab308";
    label.textContent = "Offline setup incomplete — open again when online";
    return false;
  }

  navigator.serviceWorker.addEventListener("controllerchange", refresh);
  window.addEventListener("online", refresh);
  window.addEventListener("offline", refresh);

  (async () => {
    // On a later offline launch, a valid existing cache is sufficient.
    const ready = await refresh();
    try {
      await navigator.serviceWorker.register("./service-worker.js", {
        scope: "./",
        updateViaCache: "none"
      });
      await navigator.serviceWorker.ready;
      await refresh();
    } catch {
      if (!ready && !(await refresh())) {
        label.style.color = "#eab308";
        label.textContent = "Offline setup unavailable — connect and refresh";
      }
    }
  })();
})();
