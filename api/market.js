// Twelve Data REST adapter. API key remains server-side.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.TWELVE_DATA_API_KEY || process.env.MARKET_DATA_API_KEY;
  const provider = (process.env.MARKET_DATA_PROVIDER || 'twelvedata').toLowerCase();
  if (provider !== 'twelvedata' || !apiKey) {
    return res.status(503).json({ status: 'UNAVAILABLE', message: 'Set MARKET_DATA_PROVIDER=twelvedata and TWELVE_DATA_API_KEY in server environment variables.', candles: [] });
  }

  const symbolKey = String(req.query.symbol || '').toUpperCase();
  const timeframe = String(req.query.timeframe || '5m');
  const symbols = {
    XAUUSD: { symbol: process.env.TD_SYMBOL_XAUUSD || 'XAU/USD' },
    ETHUSD: { symbol: process.env.TD_SYMBOL_ETHUSD || 'ETH/USD' },
    NIFTY: { symbol: process.env.TD_SYMBOL_NIFTY || 'NIFTY', exchange: process.env.TD_EXCHANGE_NIFTY || 'NSE' },
  };
  const intervals = { '5m':'5min', '15m':'15min', '30m':'30min', '1H':'1h', '4H':'4h', '1D':'1day' };
  if (!symbols[symbolKey] || !intervals[timeframe]) {
    return res.status(400).json({ status: 'ERROR', message: 'Unsupported symbol or timeframe. Twelve Data supports 5m, 15m, 30m, 1H, 4H and 1D here; 3m is not a supported Twelve Data interval.', candles: [] });
  }

  try {
    const params = new URLSearchParams({
      symbol: symbols[symbolKey].symbol,
      interval: intervals[timeframe],
      outputsize: '250',
      order: 'ASC',
      timezone: 'UTC',
      format: 'JSON',
    });
    if (symbols[symbolKey].exchange) params.set('exchange', symbols[symbolKey].exchange);
    const upstream = await fetch('https://api.twelvedata.com/time_series?' + params.toString(), {
      headers: { Authorization: 'apikey ' + apiKey, Accept: 'application/json' },
      signal: AbortSignal.timeout(12000),
    });
    const payload = await upstream.json();
    if (!upstream.ok || payload.status === 'error' || !Array.isArray(payload.values)) {
      const providerMessage = payload.message || 'Twelve Data did not return candle data.';
      const code = Number(payload.code || upstream.status);
      const status = code === 401 ? 'AUTH_ERROR' : code === 403 ? 'PLAN_RESTRICTED' : code === 429 ? 'RATE_LIMITED' : 'ERROR';
      return res.status(code === 401 || code === 403 || code === 429 ? code : 502).json({
        status, message: providerMessage, candles: [],
      });
    }

    const candles = payload.values.map(v => ({
      time: Math.floor(Date.parse(v.datetime + (v.datetime.endsWith('Z') ? '' : 'Z')) / 1000),
      open: Number(v.open), high: Number(v.high), low: Number(v.low), close: Number(v.close),
    })).filter(c => Number.isFinite(c.time) && ['open','high','low','close'].every(k => Number.isFinite(c[k])))
      .sort((a,b) => a.time - b.time);

    if (!candles.length) return res.status(502).json({ status:'ERROR', message:'Twelve Data response contained no valid OHLC candles.', candles:[] });
    return res.status(200).json({
      status: 'LIVE', provider: 'Twelve Data', symbol: symbolKey, timeframe,
      timestamp: new Date().toISOString(), candles,
      instrument: payload.meta?.symbol || symbols[symbolKey].symbol,
      exchange: payload.meta?.exchange || symbols[symbolKey].exchange || null,
    });
  } catch {
    return res.status(502).json({ status:'ERROR', message:'Could not connect to Twelve Data.', candles:[] });
  }
}
