import express from "express";
import cors from "cors";
import { connectDB, isDBConnected } from "./db.js";
import { hasLiveFinnhubKey } from "./services/newsService.js";
import sentimentRoutes from "./routes/sentiment.js";
import watchlistRoutes from "./routes/watchlist.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", async (_req, res) => {
  await connectDB();
  res.json({
    status: "ok",
    stack: "MERN",
    database: isDBConnected() ? "mongodb" : "memory",
    newsSource: hasLiveFinnhubKey() ? "finnhub-live" : "demo",
    timestamp: new Date().toISOString()
  });
});

app.use("/api/sentiment", sentimentRoutes);
app.use("/api/watchlist", watchlistRoutes);

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || "Internal server error"
  });
});

export default app;
