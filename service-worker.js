const CACHE_NAME = 'KLAP-SG-v1.91';

// 自オリジンで確実に存在する静的ファイルのみを指定
// ※存在しないパスや外部CDNを入れると cache.addAll() 全体が失敗する原因になります
const URLS_TO_CACHE = [
  '/',
  '/index.html',
  '/klap-mar.html',
  '/klap-marw.html',
  '/analyzer.html',
  '/manifest.json',
  '/192.png',
  '/512.png'
];

// インストール時：主要ファイルをプリキャッシュ
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(URLS_TO_CACHE))
  );
});

// フェッチ時：同一オリジンのGETリクエストを中心にキャッシュ優先で応答
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return;
  }

  const requestUrl = new URL(event.request.url);

  // 外部CDNなどの別オリジンはそのままネットワークへ流す
  if (requestUrl.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(event.request);
      })
  );
});

// アクティベート時：現行バージョン以外の古いキャッシュを削除
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((cacheName) => cacheName !== CACHE_NAME)
          .map((cacheName) => caches.delete(cacheName))
      ))
  );
});
