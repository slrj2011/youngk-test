// Netlify Serverless Function: Safe proxy for GenRank.com API v2
// Keeps GENRANK_API_KEY on the server only (set in Netlify Environment Variables).

const BASE_URL = "https://www.genrank.com/api/v2";

async function tryFetch(url, extraHeaders) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json", ...extraHeaders },
      signal: controller.signal,
    });
    clearTimeout(timeout);
    const text = await res.text();
    return { res, text };
  } catch (err) {
    clearTimeout(timeout);
    throw err;
  }
}

exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Cache-Control": "public, max-age=300",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  const rawKey = (process.env.GENRANK_API_KEY || "").trim();
  const params = event.queryStringParameters || {};
  const action = params.action || "runs";
  const category = (params.category || "coffee").replace(/[^a-z0-9_-]/gi, "");
  const language = (params.language || "ko").replace(/[^a-z-]/gi, "");

  let targetUrl = `${BASE_URL}/runs?language=${encodeURIComponent(language)}`;
  if (action === "rankings") {
    targetUrl = `${BASE_URL}/categories/${encodeURIComponent(category)}/rankings?language=${encodeURIComponent(language)}`;
  } else if (action === "questions") {
    targetUrl = `${BASE_URL}/categories/${encodeURIComponent(category)}/questions?language=${encodeURIComponent(language)}`;
  } else if (action === "categories") {
    targetUrl = `${BASE_URL}/categories?language=${encodeURIComponent(language)}`;
  }

  const attempts = rawKey
    ? [
        { Authorization: `Bearer ${rawKey}` },
        { "X-API-Key": rawKey },
        {},
      ]
    : [{}];

  try {
    let last = null;
    for (const h of attempts) {
      const result = await tryFetch(targetUrl, h);
      last = result;
      if (result.res.ok) {
        return { statusCode: 200, headers, body: result.text };
      }
      if (result.res.status !== 401 && result.res.status !== 403) {
        break;
      }
    }

    return {
      statusCode: last ? last.res.status : 502,
      headers,
      body: JSON.stringify({
        error: "UPSTREAM_ERROR",
        status: last ? last.res.status : 502,
        source: targetUrl,
        detail: last ? last.text.slice(0, 300) : "",
        message: `GenRank.com API 응답 오류 (${last ? last.res.status : 502})`,
      }),
    };
  } catch (err) {
    const isTimeout = err && err.name === "AbortError";
    return {
      statusCode: isTimeout ? 504 : 502,
      headers,
      body: JSON.stringify({
        error: isTimeout ? "UPSTREAM_TIMEOUT" : "FETCH_FAILED",
        message: isTimeout
          ? "GenRank.com API 응답이 지연되어 시간 초과되었습니다."
          : "GenRank.com API에 연결하지 못했습니다.",
      }),
    };
  }
};
