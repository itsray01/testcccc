/**
 * OneMap Singapore Proxy — Cloudflare Worker (Free Tier, Zero Credit Card)
 *
 * Keeps your OneMap credentials private, auto-refreshes the 3-day OneMap JWT
 * token automatically, and exposes CORS-safe /search and /route endpoints for
 * your GitHub Pages wedding website.
 *
 * Required Cloudflare Worker Secrets (Settings -> Variables and Secrets):
 *   ONEMAP_EMAIL    = your OneMap registered email
 *   ONEMAP_PASSWORD = your OneMap registered password
 *
 * Optional Variable:
 *   ALLOWED_ORIGIN  = https://seahlene.vercel.app (defaults to https://seahlene.vercel.app)
 */

let cachedToken = null;
let cachedExpiryMs = 0;

function getCorsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowedList = (env.ALLOWED_ORIGIN || "https://seahlene.love,https://seahlene.vercel.app,https://itsray01.github.io")
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  const isVercel = /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin);
  const isAllowed =
    allowedList.includes(origin) ||
    isVercel ||
    origin.startsWith("http://localhost:") ||
    origin.startsWith("http://127.0.0.1:");

  return {
    "Access-Control-Allow-Origin": isAllowed ? origin : allowedList[0] || "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function jsonResponse(data, status, corsHeaders) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: Object.assign(
      { "Content-Type": "application/json; charset=utf-8" },
      corsHeaders
    ),
  });
}

async function getOneMapToken(env, forceRefresh) {
  const now = Date.now();
  // Reuse cached token if it still has > 5 minutes of validity left
  if (!forceRefresh && cachedToken && cachedExpiryMs - now > 5 * 60 * 1000) {
    return cachedToken;
  }

  if (!env.ONEMAP_EMAIL || !env.ONEMAP_PASSWORD) {
    throw new Error("Missing ONEMAP_EMAIL or ONEMAP_PASSWORD worker secrets.");
  }

  const res = await fetch("https://www.onemap.gov.sg/api/auth/post/getToken", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: env.ONEMAP_EMAIL,
      password: env.ONEMAP_PASSWORD,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error("OneMap login failed (" + res.status + "): " + errText.slice(0, 180));
  }

  const data = await res.json();
  if (!data.access_token) {
    throw new Error("OneMap login response missing access_token.");
  }

  cachedToken = data.access_token;
  const expirySec = parseInt(data.expiry_timestamp, 10);
  cachedExpiryMs = !isNaN(expirySec) ? expirySec * 1000 : now + 2 * 24 * 60 * 60 * 1000;
  return cachedToken;
}

async function fetchOneMapWithRetry(url, env) {
  let token = await getOneMapToken(env, false);
  let res = await fetch(url, {
    headers: { Authorization: token },
  });

  // Auto-refresh once if token expired or was invalidated
  if (res.status === 401) {
    token = await getOneMapToken(env, true);
    res = await fetch(url, {
      headers: { Authorization: token },
    });
  }

  return res;
}

function getSingaporeDaytimeDateAndTime() {
  // Compute current Singapore time (UTC+8)
  const sgt = new Date(Date.now() + 8 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, "0");
  const mm = pad(sgt.getUTCMonth() + 1);
  const dd = pad(sgt.getUTCDate());
  const yyyy = sgt.getUTCFullYear();
  const dateStr = `${mm}-${dd}-${yyyy}`;

  const hour = sgt.getUTCHours();
  const min = sgt.getUTCMinutes();
  // Use current SGT time during daytime MRT/bus hours; otherwise default to 10:30 AM
  // so guests browsing the invite late at night still see daytime wedding transit routes.
  const timeStr =
    hour >= 7 && (hour < 21 || (hour === 21 && min <= 30))
      ? `${pad(hour)}:${pad(min)}:00`
      : "10:30:00";

  return { dateStr, timeStr };
}

export default {
  async fetch(request, env) {
    const cors = getCorsHeaders(request, env);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (request.method !== "GET") {
      return jsonResponse({ error: "Method not allowed" }, 405, cors);
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    try {
      if (path === "/" || path === "/health") {
        return jsonResponse({ ok: true, service: "onemap-wedding-proxy" }, 200, cors);
      }

      // 1. Postal Code / Address Auto-Fill Search
      if (path === "/search") {
        const q = (url.searchParams.get("q") || "").trim();
        if (q.length < 2) {
          return jsonResponse({ results: [] }, 200, cors);
        }

        const oneMapUrl =
          "https://www.onemap.gov.sg/api/common/elastic/search?searchVal=" +
          encodeURIComponent(q) +
          "&returnGeom=Y&getAddrDetails=Y&pageNum=1";

        const res = await fetchOneMapWithRetry(oneMapUrl, env);
        const data = await res.json();
        const raw = Array.isArray(data.results) ? data.results : [];

        const results = raw.slice(0, 6).map((item) => {
          const postal = item.POSTAL && item.POSTAL !== "NIL" ? String(item.POSTAL) : "";
          const address = item.ADDRESS || item.SEARCHVAL || "";
          const sub =
            item.BUILDING && item.BUILDING !== "NIL" && address.indexOf(item.BUILDING) === -1
              ? item.BUILDING
              : item.ROAD_NAME && item.ROAD_NAME !== "NIL"
                ? item.ROAD_NAME
                : "";
          return {
            label: address,
            sublabel: sub ? `${sub}${postal ? " · Singapore " + postal : ""}` : postal ? `Singapore ${postal}` : "",
            postal,
            lat: parseFloat(item.LATITUDE),
            lng: parseFloat(item.LONGITUDE),
          };
        });

        return jsonResponse({ results }, 200, cors);
      }

      // 2. Public Transport (pt) & Drive (drive) Routing
      if (path === "/route") {
        const start = (url.searchParams.get("start") || "").trim();
        const end = (url.searchParams.get("end") || "").trim();
        const mode = (url.searchParams.get("mode") || "pt").toLowerCase();

        if (!start || !end) {
          return jsonResponse({ error: "start and end coordinates required" }, 400, cors);
        }

        let oneMapUrl;
        if (mode === "drive") {
          oneMapUrl =
            "https://www.onemap.gov.sg/api/public/routingsvc/route?start=" +
            encodeURIComponent(start) +
            "&end=" +
            encodeURIComponent(end) +
            "&routeType=drive";
        } else {
          const { dateStr, timeStr } = getSingaporeDaytimeDateAndTime();
          oneMapUrl =
            "https://www.onemap.gov.sg/api/public/routingsvc/route?start=" +
            encodeURIComponent(start) +
            "&end=" +
            encodeURIComponent(end) +
            "&routeType=pt&date=" +
            encodeURIComponent(dateStr) +
            "&time=" +
            encodeURIComponent(timeStr) +
            "&mode=TRANSIT&maxWalkDistance=1000&numItineraries=3";
        }

        const res = await fetchOneMapWithRetry(oneMapUrl, env);
        const body = await res.text();
        return new Response(body, {
          status: res.status,
          headers: Object.assign(
            { "Content-Type": "application/json; charset=utf-8" },
            cors
          ),
        });
      }

      return jsonResponse({ error: "Not found" }, 404, cors);
    } catch (err) {
      return jsonResponse(
        { error: err && err.message ? err.message : "Proxy error" },
        500,
        cors
      );
    }
  },
};
