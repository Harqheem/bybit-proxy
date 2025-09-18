import express from "express";
import fetch from "node-fetch";

const app = express();
const PORT = process.env.PORT || 3000;

// Health check route
app.get("/", (req, res) => {
  res.send("✅ Bybit Proxy is running. Use /api/technical-data to fetch data.");
});

app.get("/api/technical-data", async (req, res) => {
  try {
    // Use Bybit v2 public ticker endpoint (simpler, usually works on hosted servers)
    const url = "https://api.bybit.com/v2/public/tickers?symbol=SOLUSDT";
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; Bybit-Dashboard/1.0)",
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      return res
        .status(response.status)
        .json({ error: `Bybit API error: ${response.statusText}` });
    }

    const json = await response.json();

    // If Bybit returns error
    if (json.ret_code !== 0) {
      return res.status(500).json({ error: json.ret_msg || "Bybit returned error" });
    }

    const ticker = json.result[0]; // v2 returns array of tickers

    res.json({
      symbol: ticker.symbol,
      currentPrice: ticker.last_price,
      high24h: ticker.high_price_24h,
      low24h: ticker.low_price_24h,
      volume24h: ticker.volume_24h,
      turnover24h: ticker.turnover_24h,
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
