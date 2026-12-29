import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./db.js";

const PORT = process.env.PORT || 5001;

connectDB().finally(() => {
  app.listen(PORT, () => {
    console.log(`Market Sentiment Engine API running on http://localhost:${PORT}`);
  });
});
