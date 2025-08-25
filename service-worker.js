
const CACHE = "up-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./projects.html",
  "./project.html",
  "./blog.html",
  "./post.html",
  "./about.html",
  "./services.html",
  "./resume.html",
  "./gallery.html",
  "./playground.html",
  "./contact.html",
  "./assets/css/styles.css",
  "./assets/js/app.js",
  "./assets/js/dummy-data.js",
  "./assets/img/icon-192.png",
  "./assets/img/icon-512.png"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k!==CACHE).map(k => caches.delete(k)))));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if(url.origin === location.origin){
    e.respondWith(
      caches.match(e.request).then(res => res || fetch(e.request))
    );
  }
});
