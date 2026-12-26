// Modèle de sw.js : vite.config.ts y met la version et la liste des fichiers.
const CACHE = "popote-__VERSION__", FICHIERS = "__FICHIERS__";

self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", ...FICHIERS]))));
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((l) => Promise.all(l.filter((n) => n.startsWith("popote-") && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim()),
));
self.addEventListener("fetch", (e) => {
  const { request: r } = e;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  // la page vient du réseau si possible, pour avoir la dernière version ; le reste ne change jamais sous le même nom
  if (r.mode === "navigate") e.respondWith(fetch(r).catch(() => caches.match("./", { ignoreSearch: true })));
  else e.respondWith(caches.match(r).then((x) => x ?? fetch(r)));
});
