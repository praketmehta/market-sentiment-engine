import mongoose from "mongoose";

const articleSchema = new mongoose.Schema(
  {
    headline: { type: String, required: true },
    summary: { type: String, default: "" },
    source: { type: String, default: "Market Wire" },
    url: { type: String, default: "" },
    datetime: { type: Date, required: true },
    compound: { type: Number, required: true },
    pos: { type: Number, required: true },
    neu: { type: Number, required: true },
    neg: { type: Number, required: true },
    sentiment: {
      type: String,
      enum: ["Positive", "Neutral", "Negative"],
      required: true
    },
    matchedSignals: [
      {
        term: String,
        weight: Number,
        direction: String
      }
    ]
  },
  { _id: false }
);

const analysisSchema = new mongoose.Schema(
  {
    ticker: { type: String, required: true, uppercase: true, index: true },
    companyName: { type: String, default: "" },
    lookbackDays: { type: Number, default: 14 },
    mode: { type: String, enum: ["live", "demo"], default: "demo" },
    summary: {
      totalArticles: Number,
      averageCompound: Number,
      overallSentiment: String,
      positiveCount: Number,
      neutralCount: Number,
      negativeCount: Number,
      bullishRatio: Number,
      bearishRatio: Number,
      neutralRatio: Number,
      maxPositive: Number,
      maxNegative: Number,
      uniqueSources: Number
    },
    timeline: [
      {
        date: String,
        avgCompound: Number,
        positive: Number,
        neutral: Number,
        negative: Number,
        count: Number
      }
    ],
    articles: [articleSchema]
  },
  { timestamps: true }
);

const Analysis = mongoose.models.Analysis || mongoose.model("Analysis", analysisSchema);

export default Analysis;
