import mongoose from "mongoose";

const watchlistSchema = new mongoose.Schema(
  {
    symbol: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, default: "" },
    lastScore: { type: Number, default: 0 },
    lastSentiment: {
      type: String,
      enum: ["Positive", "Neutral", "Negative"],
      default: "Neutral"
    },
    articleCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const Watchlist = mongoose.models.Watchlist || mongoose.model("Watchlist", watchlistSchema);

export default Watchlist;
