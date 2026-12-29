# Market Sentiment Engine (MERN Stack)

A full-stack **MERN (MongoDB, Express.js, React, Node.js)** financial NLP web application that analyzes real-time stock market news headlines and quantifies market sentiment using **VADER** enhanced with a curated financial signal lexicon.

## Features

- **Real-Time Financial News & Sentiment Pipeline:** Fetches live ticker headlines from Finnhub (with automatic multi-day demo fallback when no API key is set) and computes `compound`, `positive`, `neutral`, and `negative` polarity scores.
- **Interactive Analytics Dashboard:** KPI sentiment gauge, bullish/bearish split bar, daily sentiment momentum area chart, and polarity distribution donut chart.
- **Live NLP Headline Lab:** Test any custom financial headline or earnings call excerpt to inspect polarity scores and detected financial signal keywords.
- **MongoDB Persistence:** Stores saved stock watchlists and historical sentiment scans in MongoDB Atlas (with seamless in-memory fallback for zero-config previews).
- **One-Click CSV Reporting:** Exports scored headlines and polarity metrics directly to CSV via `/api/sentiment/export`.

## Tech Stack

- **MongoDB & Mongoose:** Watchlist and scan history persistence (`server/models/`)
- **Express.js & Node.js:** REST API + Vercel Serverless Functions (`server/`, `api/index.js`)
- **React & Vite:** Interactive fintech dashboard with Recharts & Lucide icons (`client/`)
- **NLP:** `vader-sentiment` + financial domain lexicon weighting

## Local Development

```bash
npm run install:all
cp .env.example .env
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5001/api/health`

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import the repository into [Vercel](https://vercel.com/new).
3. Add optional Environment Variables in Vercel Project Settings:
   - `MONGODB_URI` — MongoDB Atlas connection string
   - `FINNHUB_API_KEY` — Free API key from [finnhub.io](https://finnhub.io)
4. Click **Deploy** — Vercel automatically builds `client/dist` and deploys `/api/*` as serverless Node.js functions using `vercel.json`.

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service, database, and news source status |
| `GET` | `/api/sentiment?ticker=AAPL&days=14` | Fetch & score ticker news with timeline and KPIs |
| `POST` | `/api/sentiment/analyze-text` | Score custom text (`{ "text": "..." }`) |
| `GET` | `/api/sentiment/history` | List recent sentiment scans |
| `DELETE` | `/api/sentiment/history/:id` | Delete a scan record |
| `GET` | `/api/sentiment/export?ticker=AAPL&days=14` | Download RFC-4180 CSV report |
| `GET` | `/api/watchlist` | List saved watchlist tickers |
| `POST` | `/api/watchlist` | Save or update a ticker in watchlist |
| `DELETE` | `/api/watchlist/:symbol` | Remove a ticker from watchlist |
