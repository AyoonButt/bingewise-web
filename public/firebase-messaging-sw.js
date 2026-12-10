// Firebase Cloud Messaging service worker.
// Keep the config below in sync with NEXT_PUBLIC_FIREBASE_* in .env.local.
importScripts("https://www.gstatic.com/firebasejs/12.18.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.18.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyCeiOB1O5A1p6Hzv7f9kigDhIPy8i2XEwc",
  authDomain: "bingewise-38080.firebaseapp.com",
  projectId: "bingewise-38080",
  storageBucket: "bingewise-38080.firebasestorage.app",
  messagingSenderId: "1004857501128",
  appId: "1:1004857501128:web:f85a4f2aefd4b05d5e4cfd",
});

const messaging = firebase.messaging();

function notifyClients(message) {
  self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
    clients.forEach((client) => client.postMessage(message));
  });
}

messaging.onBackgroundMessage((payload) => {
  const data = payload.data || {};
  const type = data.type;

  if (type === "force_logout" || type === "session_expired") {
    notifyClients({ type: "FORCE_LOGOUT", reason: data.reason });
    return;
  }

  const title = data.title || "BingeWise";
  const body = data.message || "";
  const referenceId = parseInt(data.referenceId || "0", 10) || 0;
  const senderName = data.senderName || "";
  const posterUrl = data.posterUrl || data.imageUrl || "";

  const notificationOptions = {
    body,
    icon: posterUrl || "/images/bingewise.png",
    badge: "/images/bingewise.png",
    tag: `${type}_${referenceId}_${parseInt(data.notificationId || "0", 10) || 0}`,
    renotify: true,
    data: {
      type,
      referenceId,
      contentId: parseInt(data.contentId || "0", 10) || 0,
      senderName,
      senderUserId: parseInt(data.senderUserId || "0", 10) || 0,
      mediaType: data.mediaType || "",
      notificationId: parseInt(data.notificationId || "0", 10) || 0,
      posterUrl: data.posterUrl || data.imageUrl || "",
      message: body || "",
    },
  };

  self.registration.showNotification(title, notificationOptions);
});

const postTypes = [
  "REPLY",
  "SHARE",
  "UPCOMING_RELEASE",
  "SEQUEL_RELEASE",
  "NEW_COLLECTION_MOVIE",
  "NEW_SEASON",
  "NEW_SEASON_SOON",
  "SHOW_STATUS_CHANGE",
  "NEW_FRANCHISE_SHOW",
  "STREAMING_AVAILABLE",
  "MOVIE_RELEASING_SOON",
  "MOVIE_RELEASING",
  "UPCOMING_SEASON",
  "comment",
  "share",
  "new_release",
];

// Backend jobs that carry the TMDB id in referenceId (contentId = 0) instead
// of a post id — verified against production payloads. Treating their
// referenceId as a post id lands on /activity/item/{tmdbId} → post not found.
const tmdbReferenceTypes = ["UPCOMING_RELEASE", "UPCOMING_SEASON"];

// Content notifications open poster detail (media) via the TMDB id carried in
// contentId; when only the post id (referenceId) is known, fetch the post and
// use its tmdbId/type — the same resolution the post card performs — falling
// back to the post page only if that lookup fails.
async function notificationUrl(notificationData) {
  const { type, referenceId, contentId, senderName, senderUserId, mediaType, posterUrl, message } = notificationData || {};
  if (type === "WATCHLIST_SHARE") {
    if (posterUrl && posterUrl.startsWith("/watchlists/")) return posterUrl;
    if (contentId && contentId > 0) return `/watchlists/${contentId}`;
    if (referenceId && referenceId > 0) return `/watchlists/${referenceId}`;
  }
  if (postTypes.includes(type)) {
    // Backend mediaType has shipped typos ('mobie') — prefix-match 'm'.
    const typeParam = String(mediaType || "").toLowerCase().startsWith("m") ? "movie" : "tv";
    if (contentId && contentId > 0) {
      return `/post/${contentId}?type=${typeParam}`;
    }
    if (referenceId && tmdbReferenceTypes.includes(type)) {
      return `/post/${referenceId}?type=${typeParam}`;
    }
    if (referenceId) {
      try {
        const res = await fetch(`/api/backend/api/posts/${referenceId}/en-US`);
        if (res.ok) {
          const post = await res.json();
          if (post.tmdbId && post.tmdbId > 0) {
            const typeParam = (post.type || mediaType) === "movie" ? "movie" : "tv";
            return `/post/${post.tmdbId}?type=${typeParam}`;
          }
        }
      } catch {
        // fall through to the post page
      }
      return `/activity/item/${referenceId}`;
    }
  }
  if (type === "MESSAGE" || type === "FOLLOW_REQUEST" || type === "FOLLOW_REQUEST_ACCEPTED" || type === "NEW_FOLLOWER" || type === "follow" || type === "FOLLOW") {
    const username = (message || "").match(/@([A-Za-z0-9_.-]+)/)?.[1];
    if (username) return `/user/${username}`;
    if (senderName) return `/user/${senderName}`;
  }
  return "/feed";
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const notificationId = parseInt(data.notificationId || "0", 10) || 0;
  const markRead = notificationId > 0
    ? fetch(`/api/notifications/${notificationId}/read`, { method: "PUT", credentials: "include" }).catch(() => {})
    : Promise.resolve();
  event.waitUntil(
    Promise.allSettled([markRead, notificationUrl(data)])
      .then(([, urlResult]) => (urlResult.status === "fulfilled" ? urlResult.value : "/feed"))
      .then((url) =>
        self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
          for (const client of clients) {
            if ("focus" in client && "url" in client) {
              const clientUrl = new URL(client.url);
              if (clientUrl.pathname + clientUrl.search === url) {
                return client.focus();
              }
            }
          }
          return self.clients.openWindow(url);
        })
      )
      .catch(() => self.clients.openWindow("/feed"))
  );
});