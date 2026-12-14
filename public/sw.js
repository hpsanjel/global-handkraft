const CACHE_VERSION = "v1";
const STATIC_CACHE = `gh-static-${CACHE_VERSION}`;
const PAGES_CACHE = `gh-pages-${CACHE_VERSION}`;
const OFFLINE_URL = "/offline";

const PRECACHE_ASSETS = [
	OFFLINE_URL,
	"/images/globalhandicraft-logo.png",
	"/images/android-chrome-192x192.png",
	"/images/android-chrome-512x512.png",
	"/images/apple-touch-icon.png",
];

// Never cache authenticated, checkout, admin, or API routes.
const BYPASS_PREFIXES = ["/api/", "/admin", "/account", "/checkout", "/login", "/register", "/auth", "/seed"];

function shouldBypass(url) {
	return BYPASS_PREFIXES.some((prefix) => url.pathname.startsWith(prefix));
}

self.addEventListener("install", (event) => {
	event.waitUntil(
		caches
			.open(STATIC_CACHE)
			.then((cache) =>
				Promise.allSettled(
					PRECACHE_ASSETS.map((asset) =>
						cache.add(new Request(asset, { cache: "reload" })).catch(() => undefined),
					),
				),
			)
			.then(() => self.skipWaiting()),
	);
});

self.addEventListener("activate", (event) => {
	const allowedCaches = new Set([STATIC_CACHE, PAGES_CACHE]);
	event.waitUntil(
		caches
			.keys()
			.then((keys) =>
				Promise.all(keys.filter((key) => !allowedCaches.has(key)).map((key) => caches.delete(key))),
			)
			.then(() => self.clients.claim()),
	);
});

self.addEventListener("message", (event) => {
	if (event.data && event.data.type === "SKIP_WAITING") {
		self.skipWaiting();
	}
});

self.addEventListener("fetch", (event) => {
	const { request } = event;
	if (request.method !== "GET") {
		return;
	}

	const url = new URL(request.url);
	if (url.origin !== self.location.origin) {
		return;
	}

	if (shouldBypass(url)) {
		return;
	}

	// Page navigations: network-first, cache fallback for public pages, then /offline.
	if (request.mode === "navigate") {
		event.respondWith(
			fetch(request)
				.then((networkResponse) => {
					if (networkResponse.ok && networkResponse.type === "basic") {
						const copy = networkResponse.clone();
						caches.open(PAGES_CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
					}
					return networkResponse;
				})
				.catch(async () => {
					const cachedPage = await caches.match(request);
					if (cachedPage) {
						return cachedPage;
					}
					const offlinePage = await caches.match(OFFLINE_URL);
					return offlinePage || Response.error();
				}),
		);
		return;
	}

	// Static assets (Next.js hashed chunks & public images): stale-while-revalidate.
	const isStaticAsset =
		url.pathname.startsWith("/_next/static/") ||
		url.pathname.startsWith("/images/") ||
		url.pathname === "/favicon.ico";

	if (isStaticAsset) {
		event.respondWith(
			caches.open(STATIC_CACHE).then(async (cache) => {
				const cached = await cache.match(request);
				const networkFetch = fetch(request)
					.then((response) => {
						if (response.ok) {
							cache.put(request, response.clone()).catch(() => undefined);
						}
						return response;
					})
					.catch(() => cached);

				return cached || networkFetch;
			}),
		);
	}
});
