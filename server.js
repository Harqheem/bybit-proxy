import express from "express";
import fetch from "node-fetch";

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("✅ Bybit Proxy is running. Use /api/technical-data to fetch data.");
});

app.get("/api/technical-data", async (req, res) => {
  try {
    const url = "https://api.bybit.com/v5/market/tickers?category=spot&symbol=SOLUSDT";
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; SOL-Dashboard/1.0)",
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      return res
        .status(response.status)
        .json({ error: `Bybit API error: ${response.statusText}` });
    }

    const json = await response.json();

    if (json.retCode !== 0) {
      return res.status(500).json({ error: json.retMsg || "Bybit returned error" });
    }

    const ticker = json.result.list[0];

    res.json({
      symbol: ticker.symbol,
      currentPrice: ticker.lastPrice,
      high24h: ticker.highPrice24h,
      low24h: ticker.lowPrice24h,
      volume24h: ticker.volume24h,
      turnover24h: ticker.turnover24h,
      timestamp: Date.now()
    });
  } catch (err) {
    console.error("Proxy error:", err);
    res.status(500).json({ error: "Failed to fetch from Bybit" });
  }
});

app.listen(PORT, () => {
  console.log(`Proxy server running on port ${PORT}`);
});
