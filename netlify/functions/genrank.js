// Netlify Serverless Function: Safe proxy for GenRank.com API v2
// Keeps GENRANK_API_KEY on the server only (set in Netlify Environment Variables).
// Never hardcode API keys in this file or in client HTML/JS.

const BASE_URL = "https://www.genrank.com/api/v2";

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

  const apiKey = process.env.GENRANK_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 503,
      headers,
      body: JSON.stringify({
        error: "GENRANK_API_KEY_MISSING",
        message: "Netlify 환경 변수에 GENRANK_API_KEY가 아직 설정되지 않았습니다.",
      }),
    };
  }

  const params = event.queryStringParameters || {};
  const action = params.action || "runs";
  const category = (params.category || "coffee").replace(/[^a-z0-9_-]/gi, "");
  const language = (params.language || "ko").replace(/[^a-z-]/gi, "");

  let targetUrl = `${BASE_URL}/runs`;
  if (action === "rankings") {
    targetUrl = `${BASE_URL}/categories/${encodeURIComponent(category)}/rankings?language=${encodeURIComponent(language)}`;
  } else if (action === "questions") {
    targetUrl = `${BASE_URL}/categories/${encodeURIComponent(category)}/questions?language=${encodeURIComponent(language)}`;
  } else if (action === "categories") {
    targetUrl = `${BASE_URL}/categories?language=${encodeURIComponent(language)}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(targetUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${apiKey}`,
        "X-API-Key": apiKey,
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    const text = await res.text();
    if (!res.ok) {
      return {
        statusCode: res.status,
        headers,
        body: JSON.stringify({
          error: "UPSTREAM_ERROR",
          status: res.status,
          source: targetUrl,
          message: `GenRank.com API 응답 오류 (${res.status})`,
        }),
      };
    }

    return {
      statusCode: 200,
      headers,
      body: text,
    };
  } catch (err) {
    clearTimeout(timeout);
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
