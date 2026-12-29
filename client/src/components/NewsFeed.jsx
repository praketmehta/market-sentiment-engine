import React, { useMemo, useState } from "react";
import { ExternalLink, Newspaper } from "lucide-react";

function formatDate(value) {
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

export default function NewsFeed({ articles }) {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("latest");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = articles.filter((item) => {
      if (filter !== "All" && item.sentiment !== filter) return false;
      if (q) {
        const hay = `${item.headline} ${item.source} ${item.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "bullish") {
      sorted.sort((a, b) => b.compound - a.compound);
    } else if (sortBy === "bearish") {
      sorted.sort((a, b) => a.compound - b.compound);
    } else {
      sorted.sort((a, b) => new Date(b.datetime) - new Date(a.datetime));
    }
    return sorted;
  }, [articles, filter, query, sortBy]);

  return (
    <section className="card">
      <div className="section-header">
        <div className="section-title">
          <Newspaper size={17} color="#38bdf8" />
          <span>Scored Financial Headlines ({filtered.length})</span>
        </div>

        <div className="feed-controls">
          <div className="tabs">
            {["All", "Positive", "Neutral", "Negative"].map((label) => (
              <button
                key={label}
                type="button"
                className={`tab-btn ${filter === label ? "active" : ""}`}
                onClick={() => setFilter(label)}
              >
                {label}
              </button>
            ))}
          </div>

          <input
            type="text"
            className="text-input"
            style={{ width: 200, padding: "7px 12px", fontSize: "0.82rem" }}
            placeholder="Filter headlines..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <select
            className="select-input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="latest">Sort: Latest</option>
            <option value="bullish">Sort: Most Bullish</option>
            <option value="bearish">Sort: Most Bearish</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">No headlines match the current filter.</div>
      ) : (
        <div className="news-list">
          {filtered.map((item, idx) => {
            const sentimentKey = item.sentiment.toLowerCase();
            return (
              <article key={`${item.headline}-${idx}`} className="news-item">
                <div>
                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="news-headline"
                    >
                      <span>{item.headline}</span>
                      <ExternalLink size={14} style={{ flexShrink: 0, marginTop: 3 }} />
                    </a>
                  ) : (
                    <div className="news-headline">{item.headline}</div>
                  )}

                  {item.summary && <p className="news-summary">{item.summary}</p>}

                  <div className="news-meta">
                    <span>{item.source}</span>
                    <span>{formatDate(item.datetime)}</span>
                    <span className="mono">
                      P:{(item.pos * 100).toFixed(0)}% N:{(item.neu * 100).toFixed(0)}% B:
                      {(item.neg * 100).toFixed(0)}%
                    </span>
                  </div>

                  {item.matchedSignals?.length > 0 && (
                    <div className="signal-tags" style={{ marginTop: 8 }}>
                      {item.matchedSignals.map((sig, sIdx) => (
                        <span key={sIdx} className={`signal-tag ${sig.direction}`}>
                          {sig.term}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="news-score-col">
                  <span className={`score-number mono ${sentimentKey}`}>
                    {item.compound > 0 ? "+" : ""}
                    {item.compound.toFixed(3)}
                  </span>
                  <span className={`badge ${sentimentKey}`}>{item.sentiment}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
