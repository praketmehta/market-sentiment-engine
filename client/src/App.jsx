import React, { useCallback, useEffect, useState } from "react";
import {
  addToWatchlist,
  deleteHistoryItem,
  fetchHealth,
  fetchHistory,
  fetchSentiment,
  fetchWatchlist,
  removeFromWatchlist
} from "./api.js";
import Header from "./components/Header.jsx";
import SearchBar from "./components/SearchBar.jsx";
import KpiGrid from "./components/KpiGrid.jsx";
import ChartsRow from "./components/ChartsRow.jsx";
import HeadlineLab from "./components/HeadlineLab.jsx";
import WatchlistPanel from "./components/WatchlistPanel.jsx";
import NewsFeed from "./components/NewsFeed.jsx";

export default function App() {
  const [ticker, setTicker] = useState("AAPL");
  const [days, setDays] = useState(14);
  const [report, setReport] = useState(null);
  const [health, setHealth] = useState(null);
  const [watchlist, setWatchlist] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshSidePanels = useCallback(async () => {
    try {
      const [wlRes, histRes] = await Promise.all([fetchWatchlist(), fetchHistory()]);
      setWatchlist(wlRes.items || []);
      setHistory(histRes.items || []);
    } catch {
      return;
    }
  }, []);

  const runAnalysis = useCallback(
    async (targetTicker, targetDays) => {
      const sym = String(targetTicker || "AAPL").toUpperCase();
      const windowDays = Number(targetDays) || 14;
      setTicker(sym);
      setDays(windowDays);
      setLoading(true);
      setError("");

      try {
        const data = await fetchSentiment(sym, windowDays);
        setReport(data);
        await refreshSidePanels();
      } catch (err) {
        setError(err.message || "Failed to load sentiment analysis.");
      } finally {
        setLoading(false);
      }
    },
    [refreshSidePanels]
  );

  useEffect(() => {
    fetchHealth()
      .then((res) => setHealth(res))
      .catch(() => setHealth(null));
    runAnalysis("AAPL", 14);
  }, [runAnalysis]);

  const isSaved = watchlist.some((item) => item.symbol === ticker);

  async function handleToggleWatchlist() {
    try {
      if (isSaved) {
        await removeFromWatchlist(ticker);
      } else {
        await addToWatchlist({
          symbol: ticker,
          name: report?.companyName,
          lastScore: report?.summary?.averageCompound,
          lastSentiment: report?.summary?.overallSentiment,
          articleCount: report?.summary?.totalArticles
        });
      }
      await refreshSidePanels();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRemoveWatchlist(symbol) {
    try {
      await removeFromWatchlist(symbol);
      await refreshSidePanels();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteHistory(id) {
    try {
      await deleteHistoryItem(id);
      await refreshSidePanels();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleDaysChange(nextDays) {
    setDays(nextDays);
    runAnalysis(ticker, nextDays);
  }

  return (
    <div className="app-shell">
      <Header health={health} ticker={ticker} days={days} mode={report?.mode} />

      <SearchBar
        ticker={ticker}
        days={days}
        loading={loading}
        isSaved={isSaved}
        onAnalyze={runAnalysis}
        onDaysChange={handleDaysChange}
        onToggleWatchlist={handleToggleWatchlist}
      />

      {error && <div className="banner-error">{error}</div>}

      {loading && !report ? (
        <div style={{ display: "grid", gap: 16 }}>
          <div className="skeleton" style={{ height: 120 }} />
          <div className="skeleton" style={{ height: 290 }} />
          <div className="skeleton" style={{ height: 260 }} />
        </div>
      ) : (
        report && (
          <>
            <div className="ticker-header">
              <div className="ticker-title">
                <h2 className="mono">{report.ticker}</h2>
                <span className="ticker-company">{report.companyName}</span>
              </div>
              <span className="ticker-meta">
                Last updated {new Date(report.analyzedAt).toLocaleTimeString()} ·{" "}
                {report.mode === "live" ? "Live Finnhub News" : "Simulated Market News"}
              </span>
            </div>

            <KpiGrid summary={report.summary} lookbackDays={report.lookbackDays} />

            <ChartsRow timeline={report.timeline} summary={report.summary} />

            <div className="workspace-grid">
              <HeadlineLab />
              <WatchlistPanel
                watchlist={watchlist}
                history={history}
                activeTicker={ticker}
                onSelectTicker={(sym, d) => runAnalysis(sym, d || days)}
                onRemoveWatchlist={handleRemoveWatchlist}
                onDeleteHistory={handleDeleteHistory}
              />
            </div>

            <NewsFeed articles={report.articles} />
          </>
        )
      )}

      <footer className="footer">
        Built with MongoDB, Express, React & Node.js · VADER Financial NLP Engine
      </footer>
    </div>
  );
}
