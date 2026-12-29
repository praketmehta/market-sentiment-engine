import express from "express";
import { connectDB } from "../db.js";
import Watchlist from "../models/Watchlist.js";
import { fetchFinancialNews, resolveCompanyName } from "../services/newsService.js";
import { analyzeArticles } from "../services/sentimentService.js";
import {
  getMemoryWatchlist,
  removeMemoryWatchlist,
  upsertMemoryWatchlist
} from "../store/memoryStore.js";

const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    const db = await connectDB();
    if (db) {
      const items = await Watchlist.find().sort({ updatedAt: -1 }).lean();
      return res.json({ storage: "mongodb", items });
    }

    res.json({ storage: "memory", items: getMemoryWatchlist() });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const rawSymbol = String(req.body?.symbol || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9.-]/g, "")
      .slice(0, 10);

    if (!rawSymbol) {
      return res.status(400).json({ error: "Valid stock ticker symbol is required." });
    }

    let lastScore = req.body?.lastScore;
    let lastSentiment = req.body?.lastSentiment;
    let articleCount = req.body?.articleCount;
    const name = req.body?.name || resolveCompanyName(rawSymbol);

    if (typeof lastScore !== "number" || !lastSentiment) {
      const news = await fetchFinancialNews(rawSymbol, 14);
      const analyzed = analyzeArticles(news.articles);
      lastScore = analyzed.summary.averageCompound;
      lastSentiment = analyzed.summary.overallSentiment;
      articleCount = analyzed.summary.totalArticles;
    }

    const db = await connectDB();
    if (db) {
      const item = await Watchlist.findOneAndUpdate(
        { symbol: rawSymbol },
        { symbol: rawSymbol, name, lastScore, lastSentiment, articleCount },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      ).lean();
      return res.status(201).json({ storage: "mongodb", item });
    }

    const item = upsertMemoryWatchlist({
      symbol: rawSymbol,
      name,
      lastScore,
      lastSentiment,
      articleCount
    });
    res.status(201).json({ storage: "memory", item });
  } catch (error) {
    next(error);
  }
});

router.delete("/:symbol", async (req, res, next) => {
  try {
    const symbol = String(req.params.symbol || "").trim().toUpperCase();
    const db = await connectDB();
    if (db) {
      await Watchlist.findOneAndDelete({ symbol });
      return res.json({ deleted: true, symbol });
    }

    removeMemoryWatchlist(symbol);
    res.json({ deleted: true, symbol });
  } catch (error) {
    next(error);
  }
});

export default router;
