const memoryState = globalThis.__marketSentimentMemory || {
  history: [],
  watchlist: [
    {
      _id: "wl-aapl",
      symbol: "AAPL",
      name: "Apple Inc.",
      lastScore: 0.28,
      lastSentiment: "Positive",
      articleCount: 12,
      updatedAt: new Date().toISOString()
    },
    {
      _id: "wl-nvda",
      symbol: "NVDA",
      name: "NVIDIA Corp.",
      lastScore: 0.41,
      lastSentiment: "Positive",
      articleCount: 12,
      updatedAt: new Date().toISOString()
    },
    {
      _id: "wl-tsla",
      symbol: "TSLA",
      name: "Tesla Inc.",
      lastScore: -0.08,
      lastSentiment: "Negative",
      articleCount: 12,
      updatedAt: new Date().toISOString()
    },
    {
      _id: "wl-msft",
      symbol: "MSFT",
      name: "Microsoft Corp.",
      lastScore: 0.24,
      lastSentiment: "Positive",
      articleCount: 12,
      updatedAt: new Date().toISOString()
    }
  ]
};

globalThis.__marketSentimentMemory = memoryState;

export function getMemoryHistory() {
  return memoryState.history.slice(0, 15);
}

export function addMemoryHistory(record) {
  const item = {
    _id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ...record,
    createdAt: new Date().toISOString()
  };
  memoryState.history.unshift(item);
  if (memoryState.history.length > 30) {
    memoryState.history.length = 30;
  }
  return item;
}

export function removeMemoryHistory(id) {
  const index = memoryState.history.findIndex((item) => item._id === id);
  if (index === -1) return false;
  memoryState.history.splice(index, 1);
  return true;
}

export function getMemoryWatchlist() {
  return [...memoryState.watchlist].sort(
    (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
  );
}

export function upsertMemoryWatchlist(entry) {
  const symbol = entry.symbol.toUpperCase();
  const existingIndex = memoryState.watchlist.findIndex((item) => item.symbol === symbol);
  const now = new Date().toISOString();

  if (existingIndex >= 0) {
    memoryState.watchlist[existingIndex] = {
      ...memoryState.watchlist[existingIndex],
      ...entry,
      symbol,
      updatedAt: now
    };
    return memoryState.watchlist[existingIndex];
  }

  const created = {
    _id: `wl-${symbol.toLowerCase()}-${Date.now()}`,
    symbol,
    name: entry.name || symbol,
    lastScore: entry.lastScore ?? 0,
    lastSentiment: entry.lastSentiment || "Neutral",
    articleCount: entry.articleCount ?? 0,
    updatedAt: now
  };
  memoryState.watchlist.unshift(created);
  return created;
}

export function removeMemoryWatchlist(symbol) {
  const upper = symbol.toUpperCase();
  const index = memoryState.watchlist.findIndex((item) => item.symbol === upper);
  if (index === -1) return false;
  memoryState.watchlist.splice(index, 1);
  return true;
}
