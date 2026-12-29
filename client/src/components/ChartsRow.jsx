import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { PieChart as PieIcon, TrendingUp } from "lucide-react";

function TimelineTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const point = payload[0].payload;

  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-title mono">{label}</div>
      <div>
        Avg Score:{" "}
        <strong className="mono">
          {point.avgCompound > 0 ? "+" : ""}
          {point.avgCompound.toFixed(3)}
        </strong>
      </div>
      <div>
        Articles: <strong className="mono">{point.count}</strong> ({point.positive} pos /{" "}
        {point.neutral} neu / {point.negative} neg)
      </div>
    </div>
  );
}

export default function ChartsRow({ timeline, summary }) {
  const pieData = [
    { name: "Positive", value: summary.positiveCount, ratio: summary.bullishRatio, color: "#10b981" },
    { name: "Neutral", value: summary.neutralCount, ratio: summary.neutralRatio, color: "#f59e0b" },
    { name: "Negative", value: summary.negativeCount, ratio: summary.bearishRatio, color: "#f43f5e" }
  ];

  const activePieData = pieData.filter((d) => d.value > 0);

  return (
    <section className="charts-grid">
      <div className="card">
        <div className="section-header">
          <div className="section-title">
            <TrendingUp size={17} color="#38bdf8" />
            <span>Sentiment Momentum Timeline</span>
          </div>
          <span className="section-subtitle">Daily average compound polarity</span>
        </div>

        <div className="chart-box">
          {timeline.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="sentimentGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,0.1)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  stroke="#64748b"
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  tickFormatter={(val) => val.slice(5)}
                />
                <YAxis
                  domain={[-1, 1]}
                  stroke="#64748b"
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  tickFormatter={(val) => val.toFixed(1)}
                />
                <ReferenceLine y={0} stroke="rgba(148,163,184,0.45)" strokeDasharray="4 4" />
                <Tooltip content={<TimelineTooltip />} />
                <Area
                  type="monotone"
                  dataKey="avgCompound"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  fill="url(#sentimentGradient)"
                  activeDot={{ r: 5, fill: "#38bdf8" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">No timeline points available for this window.</div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="section-header">
          <div className="section-title">
            <PieIcon size={17} color="#6366f1" />
            <span>Polarity Breakdown</span>
          </div>
          <span className="section-subtitle">Article classification share</span>
        </div>

        <div className="donut-wrap">
          <div className="donut-chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={activePieData.length ? activePieData : [{ name: "None", value: 1, color: "#1e293b" }]}
                  dataKey="value"
                  innerRadius={56}
                  outerRadius={78}
                  paddingAngle={3}
                  stroke="none"
                >
                  {(activePieData.length ? activePieData : [{ color: "#1e293b" }]).map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <strong className="mono">{summary.totalArticles}</strong>
              <span>Headlines</span>
            </div>
          </div>

          <div className="legend-list">
            {pieData.map((item) => (
              <div key={item.name} className="legend-item">
                <div className="legend-row">
                  <span>{item.name}</span>
                  <span className="mono">
                    {item.value} ({item.ratio}%)
                  </span>
                </div>
                <div className="legend-bar-bg">
                  <div
                    className="legend-bar-fill"
                    style={{ width: `${item.ratio}%`, background: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
