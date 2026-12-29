export const TICKER_CATALOG = {
  AAPL: "Apple Inc.",
  NVDA: "NVIDIA Corp.",
  TSLA: "Tesla Inc.",
  MSFT: "Microsoft Corp.",
  AMZN: "Amazon.com Inc.",
  GOOGL: "Alphabet Inc.",
  META: "Meta Platforms Inc.",
  SPY: "SPDR S&P 500 ETF",
  AMD: "Advanced Micro Devices",
  NFLX: "Netflix Inc.",
  JPM: "JPMorgan Chase & Co.",
  COIN: "Coinbase Global Inc."
};

export function resolveCompanyName(ticker) {
  const upper = String(ticker || "AAPL").toUpperCase();
  return TICKER_CATALOG[upper] || `${upper} Holdings`;
}

function formatDateYMD(date) {
  return date.toISOString().slice(0, 10);
}

function hashTicker(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function generateMockNews(ticker, days) {
  const upper = ticker.toUpperCase();
  const company = resolveCompanyName(upper);
  const seed = hashTicker(upper);
  const sources = [
    "Reuters",
    "Bloomberg",
    "CNBC",
    "Financial Times",
    "Wall Street Journal",
    "MarketWatch",
    "Barron's",
    "Seeking Alpha"
  ];

  const templates = [
    {
      headline: `${company} (${upper}) rallies as quarterly earnings beat analyst consensus on strong demand`,
      summary: `Institutional desks lifted near-term targets after ${company} posted expanding operating margins and resilient customer retention.`
    },
    {
      headline: `Analysts upgrade ${upper} citing AI product breakthrough and guidance raised for next fiscal year`,
      summary: `Sell-side coverage pointed to accelerating enterprise adoption and healthier recurring revenue visibility across core segments.`
    },
    {
      headline: `Federal Reserve signals potential rate hikes next quarter, weighing on ${upper} valuation multiples`,
      summary: `Higher benchmark Treasury yields pressured growth equities across major indices during afternoon trading.`
    },
    {
      headline: `${company} faces temporary supply chain bottlenecks across regional logistics hubs`,
      summary: `Component lead times stretched modestly in recent checks, though management reiterated full-year delivery targets.`
    },
    {
      headline: `${upper} announces expanded share buyback program following record revenue quarter`,
      summary: `Board authorization underscores robust free cash flow generation and disciplined capital allocation.`
    },
    {
      headline: `Market volatility spikes amid global geopolitical tensions affecting ${company} overseas shipments`,
      summary: `Cross-border freight insurance costs edged higher as traders hedged macro exposure ahead of policy statements.`
    },
    {
      headline: `Institutional investors rotate into ${upper} as inflation cools and bond yields stabilize`,
      summary: `Fund flow trackers recorded steady inflows into large-cap equities with durable balance sheets.`
    },
    {
      headline: `${company} maintains steady quarterly outlook ahead of industry developer conference`,
      summary: `Market participants are watching upcoming product roadmap announcements for clues on margin trajectory.`
    },
    {
      headline: `Regulatory antitrust probe introduces minor headwinds for ${upper} international services unit`,
      summary: `Legal analysts expect a multi-quarter review process with limited near-term financial impact.`
    },
    {
      headline: `Options traders turn bullish on ${upper} following technical breakout above 50-day average`,
      summary: `Call volume outpaced puts two-to-one as momentum funds added exposure into the close.`
    },
    {
      headline: `${company} unveils next-generation infrastructure partnership promising record profit expansion`,
      summary: `Multi-year commercial agreement strengthens ecosystem positioning and lowers unit deployment costs.`
    },
    {
      headline: `Short-term profit taking causes modest pullback in ${upper} after multi-week surge`,
      summary: `Equity strategists characterized the session move as routine consolidation following strong year-to-date gains.`
    },
    {
      headline: `Margin pressure and currency headwinds prompt cautious commentary on ${company} European sales`,
      summary: `Foreign exchange fluctuations trimmed sequential growth rates in selected regional channels.`
    },
    {
      headline: `${upper} reports routine quarterly SEC filing with unchanged board governance structure`,
      summary: `Disclosures aligned with prior investor presentations and showed stable liquidity reserves.`
    }
  ];

  const now = Date.now();
  const clampedDays = Math.max(3, Math.min(30, Number(days) || 14));
  const count = 14;
  const articles = [];

  for (let i = 0; i < count; i += 1) {
    const templateIndex = (i + (seed % templates.length)) % templates.length;
    const item = templates[templateIndex];
    const dayOffset = Math.floor((i / count) * clampedDays);
    const hourOffset = ((seed + i * 7) % 14) + 8;
    const timestamp = new Date(now - dayOffset * 86400000 - hourOffset * 3600000);

    articles.push({
      headline: item.headline,
      summary: item.summary,
      source: sources[(seed + i) % sources.length],
      url: `https://finance.yahoo.com/quote/${encodeURIComponent(upper)}/news/`,
      datetime: timestamp
    });
  }

  return articles;
}

export function hasLiveFinnhubKey() {
  const key = process.env.FINNHUB_API_KEY;
  return Boolean(key && key.trim() && key !== "your_finnhub_api_key_here");
}

export async function fetchFinancialNews(ticker = "AAPL", days = 14) {
  const upper = String(ticker || "AAPL")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9.-]/g, "")
    .slice(0, 10) || "AAPL";
  const lookbackDays = Math.max(1, Math.min(30, Number(days) || 14));
  const companyName = resolveCompanyName(upper);

  if (!hasLiveFinnhubKey()) {
    return {
      ticker: upper,
      companyName,
      lookbackDays,
      mode: "demo",
      articles: generateMockNews(upper, lookbackDays)
    };
  }

  const toDate = new Date();
  const fromDate = new Date(Date.now() - lookbackDays * 86400000);
  const url = `https://finnhub.io/api/v1/company-news?symbol=${encodeURIComponent(
    upper
  )}&from=${formatDateYMD(fromDate)}&to=${formatDateYMD(toDate)}&token=${encodeURIComponent(
    process.env.FINNHUB_API_KEY.trim()
  )}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!response.ok) {
      return {
        ticker: upper,
        companyName,
        lookbackDays,
        mode: "demo",
        articles: generateMockNews(upper, lookbackDays)
      };
    }

    const payload = await response.json();
    if (!Array.isArray(payload) || payload.length === 0) {
      return {
        ticker: upper,
        companyName,
        lookbackDays,
        mode: "demo",
        articles: generateMockNews(upper, lookbackDays)
      };
    }

    const seen = new Set();
    const cleaned = [];

    for (const entry of payload) {
      const headline = String(entry?.headline || "").trim();
      if (!headline) continue;
      const key = headline.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      const epochSeconds = Number(entry?.datetime);
      const dt = Number.isFinite(epochSeconds) && epochSeconds > 0
        ? new Date(epochSeconds * 1000)
        : new Date();

      cleaned.push({
        headline,
        summary: String(entry?.summary || "").trim(),
        source: String(entry?.source || "Finnhub").trim(),
        url: String(entry?.url || "").trim(),
        datetime: dt
      });

      if (cleaned.length >= 40) break;
    }

    if (cleaned.length === 0) {
      return {
        ticker: upper,
        companyName,
        lookbackDays,
        mode: "demo",
        articles: generateMockNews(upper, lookbackDays)
      };
    }

    return {
      ticker: upper,
      companyName,
      lookbackDays,
      mode: "live",
      articles: cleaned
    };
  } catch {
    clearTimeout(timer);
    return {
      ticker: upper,
      companyName,
      lookbackDays,
      mode: "demo",
      articles: generateMockNews(upper, lookbackDays)
    };
  }
}
