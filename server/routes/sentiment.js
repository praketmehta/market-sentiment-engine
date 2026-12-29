import express from "express";
import { connectDB } from "../db.js";
import Analysis from "../models/Analysis.js";
import Watchlist from "../models/Watchlist.js";
import { fetchFinancialNews } from "../services/newsService.js";
import { analyzeArticles, articlesToCSV, scoreHeadline } from "../services/sentimentService.js";
import {
  addMemoryHistory,
  getMemoryHistory,
  getMemoryWatchlist,
  removeMemoryHistory,
  upsertMemoryWatchlist
} from "../store/memoryStore.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const ticker = req.query.ticker || "AAPL";
    const days = Number(req.query.days) || 14;
    const skipSave = req.query.save === "false";

    const newsResult = await fetchFinancialNews(ticker, days);
    const analysis = analyzeArticles(newsResult.articles);

    const payload = {
      ticker: newsResult.ticker,
      companyName: newsResult.companyName,
      lookbackDays: newsResult.lookbackDays,
      mode: newsResult.mode,
      summary: analysis.summary,
      timeline: analysis.timeline,
      articles: analysis.articles,
      analyzedAt: new Date().toISOString()
    };

    const db = await connectDB();

    if (!skipSave) {
      if (db) {
        const saved = await Analysis.create({
          ticker: payload.ticker,
          companyName: payload.companyName,
          lookbackDays: payload.lookbackDays,
          mode: payload.mode,
          summary: payload.summary,
          timeline: payload.timeline,
          articles: payload.articles
        });
        payload._id = saved._id;

        await Watchlist.findOneAndUpdate(
          { symbol: payload.ticker },
          {
            lastScore: payload.summary.averageCompound,
            lastSentiment: payload.summary.overallSentiment,
            articleCount: payload.summary.totalArticles
          }
        );
      } else {
        const saved = addMemoryHistory({
          ticker: payload.ticker,
          companyName: payload.companyName,
          lookbackDays: payload.lookbackDays,
          mode: payload.mode,
          summary: payload.summary
        });
        payload._id = saved._id;

        const existing = getMemoryWatchlist().find((w) => w.symbol === payload.ticker);
        if (existing) {
          upsertMemoryWatchlist({
            symbol: payload.ticker,
            name: payload.companyName,
            lastScore: payload.summary.averageCompound,
            lastSentiment: payload.summary.overallSentiment,
            articleCount: payload.summary.totalArticles
          });
        }
      }
    }

    res.json(payload);
  } catch (error) {
    next(error);
  }
});

router.post("/analyze-text", (req, res) => {
  const { text } = req.body || {};
  if (!text || !String(text).trim()) {
    return res.status(400).json({ error: "Please provide a headline or financial text to analyze." });
  }

  const trimmed = String(text).trim().slice(0, 1000);
  const result = scoreHeadline(trimmed);

  res.json({
    text: trimmed,
    ...result,
    analyzedAt: new Date().toISOString()
  });
});

router.get("/history", async (_req, res, next) => {
  try {
    const db = await connectDB();
    if (db) {
      const items = await Analysis.find()
        .select("ticker companyName lookbackDays mode summary createdAt")
        .sort({ createdAt: -1 })
        .limit(15)
        .lean();
      return res.json({ storage: "mongodb", items });
    }

    res.json({ storage: "memory", items: getMemoryHistory() });
  } catch (error) {
    next(error);
  }
});

router.delete("/history/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const db = await connectDB();
    if (db) {
      await Analysis.findByIdAndDelete(id);
      return res.json({ deleted: true, id });
    }

    removeMemoryHistory(id);
    res.json({ deleted: true, id });
  } catch (error) {
    next(error);
  }
});

router.get("/export", async (req, res, next) => {
  try {
    const ticker = req.query.ticker || "AAPL";
    const days = Number(req.query.days) || 14;
    const newsResult = await fetchFinancialNews(ticker, days);
    const analysis = analyzeArticles(newsResult.articles);
    const csv = articlesToCSV(analysis.articles, newsResult.ticker);

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${newsResult.ticker.toLowerCase()}_sentiment_report.csv"`
    );
    res.send(csv);
  } catch (error) {
    next(error);
  }
});

export default router;
