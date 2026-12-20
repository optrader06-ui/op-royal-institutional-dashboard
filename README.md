# OP ROYAL Institutional Dashboard

Responsive React + Vite dashboard for GOLD (XAUUSD), ETHUSD and NIFTY 50.

## Run

```bash
npm install
npm run dev
```

## Market-data API contract

The server-side endpoint `GET /api/market?symbol=XAUUSD&timeframe=5m` proxies to your configured provider. The upstream endpoint must accept:
- Query parameters: `symbol`, `timeframe`
- Header: `Authorization: Bearer <server-side-key>`
- Header: `X-Market-Data-Provider`

It must return JSON in this shape:

```json
{
  "candles": [
    { "time": 1797778800, "open": 2650, "high": 2654, "low": 2648, "close": 2652 }
  ]
}
```

Candle `time` is Unix seconds. Configure `MARKET_DATA_PROVIDER`, `MARKET_DATA_API_URL`, and `MARKET_DATA_API_KEY` in your hosting provider's server-side environment settings. Never put real credentials in GitHub or browser-exposed `VITE_*` variables.

## Important data limitations

No provider is connected by default. Until configured, the app must show UNAVAILABLE and must not invent prices or signals. A single OHLC feed does not provide true bid/ask footprint, CVD, absorption or full order-book heatmap data; those require specific exchange/provider products. NIFTY, XAUUSD and ETHUSD symbol mappings must be confirmed with the selected provider.

## Strategy safety

BUY/SELL remains disabled until verified data supports the full configured sequence: HTF liquidity sweep, LTF MSS, displacement, then FVG/OB or MSS retest. Missing confirmation means NO TRADE.
