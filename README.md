# OP ROYAL Institutional Dashboard

Responsive React + Vite dashboard for GOLD (XAUUSD), ETHUSD and NIFTY 50.

## Run locally

```bash
npm install
npm run dev
```

## Twelve Data setup

Deploy this project on a serverless host that supports the `/api/market.js` function (for example Vercel). Add these **server-side** environment variables in the host dashboard:

- `MARKET_DATA_PROVIDER=twelvedata`
- `TWELVE_DATA_API_KEY` = your Twelve Data key
- Optional symbol overrides: `TD_SYMBOL_XAUUSD`, `TD_SYMBOL_ETHUSD`, `TD_SYMBOL_NIFTY`, `TD_EXCHANGE_NIFTY`

Never commit a real API key or put it in a browser-exposed `VITE_*` variable. The server endpoint calls Twelve Data's `/time_series` endpoint using the recommended Authorization header and returns normalized OHLC candles to the chart.

Supported chart intervals in this adapter: 5m, 15m, 30m, 1H, 4H, 1D. Twelve Data's documented intervals do not include 3m. The UI should use one of the supported intervals.

## Instrument availability

XAU/USD and ETH/USD are requested using Twelve Data's instrument symbols. NIFTY is requested as `NIFTY` on `NSE` by default. Availability and real-time entitlements depend on the user's Twelve Data plan and instrument coverage; if an instrument is rejected, check the symbol in Twelve Data's symbol search and set the corresponding server-side override.

## Data and strategy limitations

The current integration supplies OHLC time-series candles only. It does not provide true bid/ask footprint, CVD, absorption, or a full order-book liquidity heatmap. Those require a compatible exchange/provider data product. The strategy panel remains NO TRADE until an independently validated signal engine is implemented; live candles alone are not a trade signal.
