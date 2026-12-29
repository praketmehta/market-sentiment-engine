const API_BASE = "/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return data;
}

export function fetchHealth() {
  return request("/health");
}

export function fetchSentiment(ticker, days = 14) {
  const params = new URLSearchParams({
    ticker: String(ticker || "AAPL").toUpperCase(),
    days: String(days)
  });
  return request(`/sentiment?${params.toString()}`);
}

export function analyzeCustomText(text) {
  return request("/sentiment/analyze-text", {
    method: "POST",
    body: JSON.stringify({ text })
  });
}

export function fetchHistory() {
  return request("/sentiment/history");
}

export function deleteHistoryItem(id) {
  return request(`/sentiment/history/${encodeURIComponent(id)}`, {
    method: "DELETE"
  });
}

export function fetchWatchlist() {
  return request("/watchlist");
}

export function addToWatchlist(payload) {
  return request("/watchlist", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function removeFromWatchlist(symbol) {
  return request(`/watchlist/${encodeURIComponent(symbol)}`, {
    method: "DELETE"
  });
}

export function getExportUrl(ticker, days = 14) {
  const params = new URLSearchParams({
    ticker: String(ticker || "AAPL").toUpperCase(),
    days: String(days)
  });
  return `${API_BASE}/sentiment/export?${params.toString()}`;
}
