import React, { useState } from "react";
import { Bookmark, Clock, Trash2 } from "lucide-react";

function formatShortTime(value) {
  try {
    return new Date(value).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return "";
  }
}

export default function WatchlistPanel({
  watchlist,
  history,
  activeTicker,
  onSelectTicker,
  onRemoveWatchlist,
  onDeleteHistory
}) {
  const [tab, setTab] = useState("watchlist");

  return (
    <section className="card">
      <div className="section-header">
        <div className="section-title">
          {tab === "watchlist" ? (
            <Bookmark size={17} color="#f59e0b" />
          ) : (
            <Clock size={17} color="#38bdf8" />
          )}
          <span>{tab === "watchlist" ? "Saved Watchlist" : "Recent Scans"}</span>
        </div>

        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${tab === "watchlist" ? "active" : ""}`}
            onClick={() => setTab("watchlist")}
          >
            Watchlist ({watchlist.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === "history" ? "active" : ""}`}
            onClick={() => setTab("history")}
          >
            History ({history.length})
          </button>
        </div>
      </div>

      {tab === "watchlist" ? (
        <div className="list-scroll">
          {watchlist.length === 0 ? (
            <div className="empty-state">Save any ticker above to monitor it here.</div>
          ) : (
            watchlist.map((item) => {
              const sentimentKey = String(item.lastSentiment || "Neutral").toLowerCase();
              return (
                <div
                  key={item.symbol}
                  className="list-row"
                  style={
                    activeTicker === item.symbol
                      ? { borderColor: "var(--accent)" }
                      : undefined
                  }
                >
                  <div
                    className="list-row-main"
                    onClick={() => onSelectTicker(item.symbol)}
                  >
                    <div className="list-row-title">
                      <span className="mono">{item.symbol}</span>
                      <span className={`badge ${sentimentKey}`}>
                        {item.lastScore > 0 ? "+" : ""}
                        {Number(item.lastScore || 0).toFixed(2)}
                      </span>
                    </div>
                    <span className="list-row-sub">{item.name}</span>
                  </div>

                  <div className="list-row-right">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => onRemoveWatchlist(item.symbol)}
                      title="Remove from watchlist"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="list-scroll">
          {history.length === 0 ? (
            <div className="empty-state">Run an analysis to populate scan history.</div>
          ) : (
            history.map((item) => {
              const score = item.summary?.averageCompound ?? 0;
              const sentimentKey = String(item.summary?.overallSentiment || "Neutral").toLowerCase();
              return (
                <div key={item._id} className="list-row">
                  <div
                    className="list-row-main"
                    onClick={() => onSelectTicker(item.ticker, item.lookbackDays)}
                  >
                    <div className="list-row-title">
                      <span className="mono">{item.ticker}</span>
                      <span className={`badge ${sentimentKey}`}>
                        {score > 0 ? "+" : ""}
                        {Number(score).toFixed(2)}
                      </span>
                      <span className="section-subtitle">{item.lookbackDays}D</span>
                    </div>
                    <span className="list-row-sub">
                      {item.companyName} · {formatShortTime(item.createdAt)}
                    </span>
                  </div>

                  <div className="list-row-right">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => onDeleteHistory(item._id)}
                      title="Delete scan"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </section>
  );
}
