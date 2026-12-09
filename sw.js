// Amapola — service worker: funciona sin internet y muestra recordatorios en segundo plano.
const VERSION = 'amapola-v0.1.0';
const STATE = 'amapola-state';
const FONTS = 'amapola-fonts';
const SHELL = [
  './', 'index.html', 'styles.css', 'config.js', 'manifest.webmanifest',
  'js/app.js', 'js/cycle.js', 'js/store.js', 'js/google.js',
  'icons/poppy.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/badge-96.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (![VERSION, STATE, FONTS].includes(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // Primero la red (para tener siempre la última versión); sin internet, lo guardado.
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok) (await caches.open(VERSION)).put(req, res.clone());
        return res;
      } catch {
        return (await caches.match(req, { ignoreSearch: true })) || (await caches.match('index.html'));
      }
    })());
  } else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith((async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      (await caches.open(FONTS)).put(req, res.clone());
      return res;
    })());
  }
  // Google (Drive, Calendar, inicio de sesión) va directo a la red.
});

const pad = n => String(n).padStart(2, '0');
const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

async function checkReminders() {
  const cache = await caches.open(STATE);
  const url = new URL('state/reminders.json', self.registration.scope).href;
  const res = await cache.match(url);
  if (!res) return;
  const st = await res.json();
  st.shown = st.shown || {};
  const t = localToday();
  let changed = false;
  for (const r of st.list || []) {
    if (r.date <= t && t <= r.until && !st.shown[r.id]) {
      await self.registration.showNotification(r.title, {
        body: r.body,
        tag: r.id,
        icon: new URL('icons/icon-192.png', self.registration.scope).href,
        badge: new URL('icons/badge-96.png', self.registration.scope).href,
      });
      st.shown[r.id] = Date.now();
      changed = true;
    }
  }
  if (changed) await cache.put(url, new Response(JSON.stringify(st), { headers: { 'Content-Type': 'application/json' } }));
}

self.addEventListener('periodicsync', e => {
  if (e.tag === 'amapola-recordatorios') e.waitUntil(checkReminders());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (all.length) return all[0].focus();
    return self.clients.openWindow(self.registration.scope);
  })());
});
