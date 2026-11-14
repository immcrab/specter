/**
 * Specter proxy service worker — Scramjet v2
 * ==========================================
 *
 * Scramjet does the rewriting in the page. This worker is the controller side:
 * `controller.sw.js` keeps one controller reference per tab and forwards only
 * requests under that tab's prefix. Everything else on the site (pages, covers,
 * game documents, ads) is left on the browser's normal network path.
 */

const ADBLOCK_PATTERNS = [
    "googlesyndication.com",
    "googleadservices.com",
    "doubleclick.net",
    "adnxs.com",
    "amazon-adsystem.com",
    "rubiconproject.com",
    "pubmatic.com",
    "criteo.com",
    "openx.net",
    "taboola.com",
    "outbrain.com",
    "moatads.com",
    "casalemedia.com",
    "adsafeprotected.com",
    "chartbeat.com",
    "scorecardresearch.com",
    "quantserve.com",
    "krxd.net",
    "demdex.net",
    "advertising.com",
    "adtechus.com",
    "unityads.unity3d.com",
    "facebook.com/tr",
    "facebook.com/ads",
    "graph.facebook.com/pixel",
    "ads-api.twitter.com",
    "analytics.twitter.com",
    "youtube.com/api/stats/ads",
    "youtube.com/pagead",
    "youtube.com/get_midroll",
];

/**
 * Scramjet requests carry the real address percent-encoded in the path, so the
 * plain hostname patterns only match after one decode.
 */
function isAdBlocked(rawUrl) {
    let url = String(rawUrl || "");
    try { url = decodeURIComponent(url); } catch { /* keep the encoded form */ }
    return ADBLOCK_PATTERNS.some((pattern) => url.includes(pattern));
}

const swPath = self.location.pathname;
const basePath = swPath.substring(0, swPath.lastIndexOf("/") + 1);

// Defines `$scramjetController` with `shouldRoute(event)` and `route(event)`.
importScripts(basePath + "vendor/scramjet/controller.sw.js");

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
    if (isAdBlocked(event.request.url)) {
        event.respondWith(new Response(null, { status: 204 }));
        return;
    }

    if (typeof $scramjetController === "undefined") return;
    if (!$scramjetController.shouldRoute(event)) return;

    event.respondWith($scramjetController.route(event));
});
