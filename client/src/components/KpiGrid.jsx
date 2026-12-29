import React from "react";
import { BarChart3, Flame, Gauge, Newspaper } from "lucide-react";

function formatSigned(num) {
  const value = Number(num || 0);
  return `${value > 0 ? "+" : ""}${value.toFixed(3)}`;
}

export default function KpiGrid({ summary, lookbackDays }) {
  const sentimentKey = String(summary.overallSentiment || "Neutral").toLowerCase();
  const gaugeLeft = `${Math.max(2, Math.min(98, ((summary.averageCompound + 1) / 2) * 100))}%`;

  return (
    <section className="kpi-grid">
      <article className="kpi-card">
        <div className="kpi-top">
          <span>Overall Sentiment Index</span>
          <Gauge size={16} />
        </div>
        <div className="kpi-value-row">
          <span className={`kpi-value mono score-number ${sentimentKey}`}>
            {formatSigned(summary.averageCompound)}
          </span>
          <span className={`badge ${sentimentKey}`}>{summary.overallSentiment}</span>
        </div>
        <div className="gauge-track">
          <div className="gauge-marker" style={{ left: gaugeLeft }} />
        </div>
        <span className="kpi-sub">Composite VADER + financial lexicon polarity (-1 to +1)</span>
      </article>

      <article className="kpi-card">
        <div className="kpi-top">
          <span>Bullish vs Bearish Split</span>
          <BarChart3 size={16} />
        </div>
        <div className="kpi-value-row">
          <span className="kpi-value mono">{summary.bullishRatio}%</span>
          <span className="kpi-sub mono">
            {summary.positiveCount}P / {summary.neutralCount}N / {summary.negativeCount}B
          </span>
        </div>
        <div className="split-bar">
          <div className="split-pos" style={{ width: `${summary.bullishRatio}%` }} />
          <div className="split-neu" style={{ width: `${summary.neutralRatio}%` }} />
          <div className="split-neg" style={{ width: `${summary.bearishRatio}%` }} />
        </div>
        <span className="kpi-sub">
          {summary.bearishRatio}% bearish · {summary.neutralRatio}% neutral
        </span>
      </article>

      <article className="kpi-card">
        <div className="kpi-top">
          <span>Headlines Analyzed</span>
          <Newspaper size={16} />
        </div>
        <div className="kpi-value-row">
          <span className="kpi-value mono">{summary.totalArticles}</span>
          <span className="badge neutral">{lookbackDays}D Window</span>
        </div>
        <span className="kpi-sub">
          Aggregated across {summary.uniqueSources} distinct financial media sources
        </span>
      </article>

      <article className="kpi-card">
        <div className="kpi-top">
          <span>Polarity Extremes</span>
          <Flame size={16} />
        </div>
        <div className="kpi-value-row">
          <span className="kpi-value mono score-number positive">
            {formatSigned(summary.maxPositive)}
          </span>
          <span className="kpi-value mono score-number negative">
            {formatSigned(summary.maxNegative)}
          </span>
        </div>
        <span className="kpi-sub">Peak bullish headline vs sharpest bearish signal</span>
      </article>
    </section>
  );
}
