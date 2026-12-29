import React, { useState, useEffect } from "react";
import { Bookmark, BookmarkCheck, RefreshCw, Search } from "lucide-react";

const QUICK_TICKERS = ["AAPL", "NVDA", "TSLA", "MSFT", "AMZN", "GOOGL", "META", "SPY"];
const LOOKBACK_OPTIONS = [
  { label: "7D", value: 7 },
  { label: "14D", value: 14 },
  { label: "30D", value: 30 }
];

export default function SearchBar({
  ticker,
  days,
  loading,
  isSaved,
  onAnalyze,
  onDaysChange,
  onToggleWatchlist
}) {
  const [input, setInput] = useState(ticker);

  useEffect(() => {
    setInput(ticker);
  }, [ticker]);

  function handleSubmit(event) {
    event.preventDefault();
    const cleaned = input.trim().toUpperCase();
    if (!cleaned) return;
    onAnalyze(cleaned, days);
  }

  return (
    <section className="card search-panel">
      <form className="search-form" onSubmit={handleSubmit}>
        <div className="input-wrap">
          <Search size={16} />
          <input
            type="text"
            className="text-input mono"
            placeholder="Enter ticker symbol (e.g. AAPL, NVDA, TSLA)"
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            maxLength={10}
          />
        </div>

        <div className="days-group">
          {LOOKBACK_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`days-btn ${days === opt.value ? "active" : ""}`}
              onClick={() => onDaysChange(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          <RefreshCw size={15} />
          {loading ? "Analyzing..." : "Analyze Ticker"}
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onToggleWatchlist}
          disabled={loading}
        >
          {isSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
          {isSaved ? "Saved" : "Watchlist"}
        </button>
      </form>

      <div className="chips-row">
        <span className="chips-label">Popular:</span>
        {QUICK_TICKERS.map((sym) => (
          <button
            key={sym}
            type="button"
            className={`ticker-chip ${ticker === sym ? "active" : ""}`}
            onClick={() => onAnalyze(sym, days)}
          >
            {sym}
          </button>
        ))}
      </div>
    </section>
  );
}
