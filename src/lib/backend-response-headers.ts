const FORWARDED_BACKEND_HEADERS = [
  "X-Degraded-Mode",
  "X-Recommendation-Source",
  "X-Ranking-Strategy",
  "X-Fallback-Mode",
  "X-Stage-Gate",
  "X-Fallback-Source",
  "X-RateLimit-Limit",
  "X-RateLimit-Remaining",
  "X-RateLimit-Reset",
];

export function backendResponseHeaders(response: Response): Headers {
  const headers = new Headers();
  for (const name of FORWARDED_BACKEND_HEADERS) {
    const value = response.headers.get(name);
    if (value) headers.set(name, value);
  }
  return headers;
}
