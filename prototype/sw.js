// Service worker for Rowan Vale's push notifications ONLY. It has no fetch handler and caches nothing, so the game
// always loads fresh from the network exactly as it did before. A push carries no text: the worker asks the server
// for the latest taunt and shows it; tapping the notification opens (or focuses) the game.
const FALLBACK = { title: 'Rowan Vale', body: 'The harbour has gone quiet, Officer. Your case is waiting.' };

async function latestTaunt() {
  try {
    const sub = await self.registration.pushManager.getSubscription();
    if (!sub) return FALLBACK;
    const response = await fetch('/api/push', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'latest', endpoint: sub.endpoint }),
    });
    const data = await response.json();
    return data && typeof data.body === 'string' ? { title: data.title || FALLBACK.title, body: data.body } : FALLBACK;
  } catch {
    return FALLBACK;
  }
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  event.waitUntil(latestTaunt().then((note) => self.registration.showNotification(note.title, {
    body: note.body, icon: '/assets/icon-192.png', badge: '/assets/favicon-32.png', tag: 'rowan-taunt', renotify: true,
  })));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
    const open = windows.find((w) => new URL(w.url).origin === self.location.origin);
    return open ? open.focus() : self.clients.openWindow('/');
  }));
});
