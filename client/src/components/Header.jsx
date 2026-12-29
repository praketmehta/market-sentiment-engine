import React from "react";
import { Activity, Database, Download, Radio } from "lucide-react";
import { getExportUrl } from "../api.js";

export default function Header({ health, ticker, days, mode }) {
  const isLiveNews = mode === "live" || health?.newsSource === "finnhub-live";
  const isMongo = health?.database === "mongodb";

  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-icon">
          <Activity size={22} strokeWidth={2.4} />
        </div>
        <div>
          <h1>Market Sentiment Engine</h1>
          <p>MERN Financial NLP & Real-Time News Polarity Terminal</p>
        </div>
      </div>

      <div className="topbar-actions">
        <span className="status-pill">
          <span className={`status-dot ${isLiveNews ? "live" : "demo"}`} />
          <Radio size={13} />
          {isLiveNews ? "Finnhub Live" : "Demo Feed"}
        </span>

        <span className="status-pill">
          <span className={`status-dot ${isMongo ? "live" : "demo"}`} />
          <Database size={13} />
          {isMongo ? "MongoDB Atlas" : "Memory Store"}
        </span>

        <a
          className="btn btn-secondary"
          href={getExportUrl(ticker, days)}
          download={`${String(ticker || "AAPL").toLowerCase()}_sentiment_report.csv`}
        >
          <Download size={15} />
          Export CSV
        </a>
      </div>
    </header>
  );
}
