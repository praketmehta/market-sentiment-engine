import React, { useState } from "react";
import { FlaskConical, Sparkles } from "lucide-react";
import { analyzeCustomText } from "../api.js";

const PRESETS = [
  "Semiconductor stocks rally as AI chip demand drives record profit and guidance raised",
  "Federal Reserve signals potential rate hikes next quarter amid sticky inflation",
  "Supply chain bottlenecks cause revenue drop and layoffs across major retailers"
];

export default function HeadlineLab() {
  const [text, setText] = useState(PRESETS[0]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runAnalysis(targetText) {
    const clean = (targetText ?? text).trim();
    if (!clean) return;
    setLoading(true);
    setError("");
    try {
      const data = await analyzeCustomText(clean);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    runAnalysis(text);
  }

  const sentimentKey = result ? result.sentiment.toLowerCase() : "neutral";

  return (
    <section className="card">
      <div className="section-header">
        <div className="section-title">
          <FlaskConical size={17} color="#10b981" />
          <span>Live NLP Headline Lab</span>
        </div>
        <span className="section-subtitle">Test VADER + finance signals on any text</span>
      </div>

      <form onSubmit={handleSubmit}>
        <textarea
          className="textarea-input"
          placeholder="Paste any financial news headline, earnings call excerpt, or macro tweet..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <div className="preset-row">
          {PRESETS.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              className="preset-btn"
              onClick={() => {
                setText(sample);
                runAnalysis(sample);
              }}
            >
              Sample {idx + 1}
            </button>
          ))}
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading || !text.trim()}>
          <Sparkles size={15} />
          {loading ? "Scoring..." : "Score Headline"}
        </button>
      </form>

      {error && <div className="banner-error" style={{ marginTop: 12, marginBottom: 0 }}>{error}</div>}

      {result && (
        <div className="lab-result">
          <div className="lab-result-top">
            <span className="mono" style={{ fontSize: "1.15rem", fontWeight: 700 }}>
              Compound: {result.compound > 0 ? "+" : ""}
              {result.compound.toFixed(4)}
            </span>
            <span className={`badge ${sentimentKey}`}>{result.sentiment}</span>
          </div>

          <div className="meter-grid">
            <div className="meter-box">
              <span>Positive</span>
              <strong className="mono" style={{ color: "var(--bullish)" }}>
                {(result.pos * 100).toFixed(1)}%
              </strong>
            </div>
            <div className="meter-box">
              <span>Neutral</span>
              <strong className="mono" style={{ color: "var(--neutral)" }}>
                {(result.neu * 100).toFixed(1)}%
              </strong>
            </div>
            <div className="meter-box">
              <span>Negative</span>
              <strong className="mono" style={{ color: "var(--bearish)" }}>
                {(result.neg * 100).toFixed(1)}%
              </strong>
            </div>
          </div>

          {result.matchedSignals?.length > 0 && (
            <div className="signal-tags">
              {result.matchedSignals.map((sig, i) => (
                <span key={i} className={`signal-tag ${sig.direction}`}>
                  {sig.term} ({sig.weight > 0 ? "+" : ""}
                  {sig.weight.toFixed(2)})
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
