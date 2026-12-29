import vader from "vader-sentiment";

const FINANCIAL_LEXICON = [
  { term: "record profit", weight: 0.32 },
  { term: "record revenue", weight: 0.30 },
  { term: "earnings beat", weight: 0.30 },
  { term: "guidance raised", weight: 0.28 },
  { term: "rate cut", weight: 0.22 },
  { term: "cooling inflation", weight: 0.24 },
  { term: "inflation cools", weight: 0.24 },
  { term: "breakthrough", weight: 0.22 },
  { term: "outperform", weight: 0.24 },
  { term: "upgrade", weight: 0.22 },
  { term: "bullish", weight: 0.26 },
  { term: "rally", weight: 0.24 },
  { term: "rallies", weight: 0.24 },
  { term: "surge", weight: 0.24 },
  { term: "surges", weight: 0.24 },
  { term: "soar", weight: 0.24 },
  { term: "soars", weight: 0.24 },
  { term: "rebound", weight: 0.18 },
  { term: "breakout", weight: 0.20 },
  { term: "tailwind", weight: 0.18 },
  { term: "buyback", weight: 0.16 },
  { term: "dividend hike", weight: 0.20 },
  { term: "beats", weight: 0.20 },
  { term: "strong demand", weight: 0.22 },
  { term: "revenue drop", weight: -0.32 },
  { term: "guidance cut", weight: -0.30 },
  { term: "rate hike", weight: -0.22 },
  { term: "rate hikes", weight: -0.24 },
  { term: "supply chain bottleneck", weight: -0.24 },
  { term: "bottlenecks", weight: -0.20 },
  { term: "downgrade", weight: -0.24 },
  { term: "bearish", weight: -0.26 },
  { term: "selloff", weight: -0.26 },
  { term: "plunge", weight: -0.28 },
  { term: "plunges", weight: -0.28 },
  { term: "plummet", weight: -0.28 },
  { term: "slump", weight: -0.24 },
  { term: "tumble", weight: -0.24 },
  { term: "recession", weight: -0.28 },
  { term: "layoffs", weight: -0.24 },
  { term: "shortfall", weight: -0.24 },
  { term: "headwind", weight: -0.18 },
  { term: "headwinds", weight: -0.20 },
  { term: "volatility", weight: -0.14 },
  { term: "lawsuit", weight: -0.22 },
  { term: "investigation", weight: -0.20 },
  { term: "antitrust", weight: -0.18 },
  { term: "default", weight: -0.28 },
  { term: "bankruptcy", weight: -0.35 },
  { term: "misses", weight: -0.22 }
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function round4(value) {
  return Math.round(value * 10000) / 10000;
}

export function classifyCompound(compound) {
  if (compound >= 0.05) return "Positive";
  if (compound <= -0.05) return "Negative";
  return "Neutral";
}

export function scoreHeadline(text) {
  const cleanText = String(text || "").trim();
  if (!cleanText) {
    return {
      compound: 0,
      pos: 0,
      neu: 1,
      neg: 0,
      sentiment: "Neutral",
      matchedSignals: []
    };
  }

  const base = vader.SentimentIntensityAnalyzer.polarity_scores(cleanText);
  const lower = cleanText.toLowerCase();
  const matchedSignals = [];
  let adjustment = 0;

  for (const entry of FINANCIAL_LEXICON) {
    const pattern = new RegExp(`\\b${entry.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (pattern.test(lower)) {
      adjustment += entry.weight;
      matchedSignals.push({
        term: entry.term,
        weight: entry.weight,
        direction: entry.weight >= 0 ? "bullish" : "bearish"
      });
    }
  }

  const cappedAdjustment = clamp(adjustment, -0.55, 0.55);
  const adjustedCompound = round4(clamp(base.compound + cappedAdjustment * (1 - Math.abs(base.compound) * 0.35), -1, 1));

  let pos = base.pos;
  let neg = base.neg;
  let neu = base.neu;

  if (cappedAdjustment > 0) {
    const boost = Math.min(neu * 0.6, cappedAdjustment * 0.45);
    pos = clamp(pos + boost, 0, 1);
    neu = clamp(neu - boost, 0, 1);
  } else if (cappedAdjustment < 0) {
    const boost = Math.min(neu * 0.6, Math.abs(cappedAdjustment) * 0.45);
    neg = clamp(neg + boost, 0, 1);
    neu = clamp(neu - boost, 0, 1);
  }

  const total = pos + neu + neg || 1;

  return {
    compound: adjustedCompound,
    pos: round4(pos / total),
    neu: round4(neu / total),
    neg: round4(neg / total),
    sentiment: classifyCompound(adjustedCompound),
    matchedSignals
  };
}

export function analyzeArticles(rawArticles) {
  const scoredArticles = rawArticles.map((article) => {
    const scored = scoreHeadline(article.headline);
    return {
      headline: article.headline,
      summary: article.summary || "",
      source: article.source || "Market Wire",
      url: article.url || "",
      datetime: article.datetime instanceof Date ? article.datetime : new Date(article.datetime),
      ...scored
    };
  });

  scoredArticles.sort((a, b) => new Date(b.datetime) - new Date(a.datetime));

  const totalArticles = scoredArticles.length;
  let sumCompound = 0;
  let positiveCount = 0;
  let neutralCount = 0;
  let negativeCount = 0;
  let maxPositive = 0;
  let maxNegative = 0;
  const sources = new Set();
  const byDate = new Map();

  for (const item of scoredArticles) {
    sumCompound += item.compound;
    if (item.sentiment === "Positive") positiveCount += 1;
    else if (item.sentiment === "Negative") negativeCount += 1;
    else neutralCount += 1;

    if (item.compound > maxPositive) maxPositive = item.compound;
    if (item.compound < maxNegative) maxNegative = item.compound;
    sources.add(item.source);

    const dateKey = new Date(item.datetime).toISOString().slice(0, 10);
    if (!byDate.has(dateKey)) {
      byDate.set(dateKey, {
        date: dateKey,
        sum: 0,
        positive: 0,
        neutral: 0,
        negative: 0,
        count: 0
      });
    }
    const bucket = byDate.get(dateKey);
    bucket.sum += item.compound;
    bucket.count += 1;
    if (item.sentiment === "Positive") bucket.positive += 1;
    else if (item.sentiment === "Negative") bucket.negative += 1;
    else bucket.neutral += 1;
  }

  const averageCompound = totalArticles > 0 ? round4(sumCompound / totalArticles) : 0;

  const summary = {
    totalArticles,
    averageCompound,
    overallSentiment: classifyCompound(averageCompound),
    positiveCount,
    neutralCount,
    negativeCount,
    bullishRatio: totalArticles > 0 ? Math.round((positiveCount / totalArticles) * 100) : 0,
    bearishRatio: totalArticles > 0 ? Math.round((negativeCount / totalArticles) * 100) : 0,
    neutralRatio: totalArticles > 0 ? Math.round((neutralCount / totalArticles) * 100) : 0,
    maxPositive: round4(maxPositive),
    maxNegative: round4(maxNegative),
    uniqueSources: sources.size
  };

  const timeline = Array.from(byDate.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((entry) => ({
      date: entry.date,
      avgCompound: round4(entry.sum / entry.count),
      positive: entry.positive,
      neutral: entry.neutral,
      negative: entry.negative,
      count: entry.count
    }));

  return {
    summary,
    timeline,
    articles: scoredArticles
  };
}

function escapeCSV(value) {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function articlesToCSV(articles, ticker) {
  const headers = [
    "Ticker",
    "Date",
    "Source",
    "Headline",
    "Sentiment",
    "Compound_Score",
    "Positive",
    "Neutral",
    "Negative",
    "URL"
  ];

  const rows = articles.map((article) =>
    [
      ticker,
      new Date(article.datetime).toISOString(),
      article.source,
      article.headline,
      article.sentiment,
      article.compound,
      article.pos,
      article.neu,
      article.neg,
      article.url
    ]
      .map(escapeCSV)
      .join(",")
  );

  return [headers.join(","), ...rows].join("\n");
}
