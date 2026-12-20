// Server-side market-data proxy for Vercel.
// Expected upstream JSON: { symbol, timeframe, status, timestamp, candles:[{time,open,high,low,close}] }
// Candle time must be Unix seconds. API credentials never reach the browser.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { MARKET_DATA_API_URL, MARKET_DATA_API_KEY, MARKET_DATA_PROVIDER } = process.env;
  if (!MARKET_DATA_API_URL || !MARKET_DATA_API_KEY || !MARKET_DATA_PROVIDER) {
    return res.status(503).json({
      status: 'UNAVAILABLE',
      message: 'Market-data provider is not configured on the server.',
      candles: [],
    });
  }

  const symbol = String(req.query.symbol || '').toUpperCase();
  const timeframe = String(req.query.timeframe || '5m');
  const allowedSymbols = ['XAUUSD', 'ETHUSD', 'NIFTY'];
  const allowedFrames = ['3m', '5m', '15m', '30m', '1H', '4H', '1D'];
  if (!allowedSymbols.includes(symbol) || !allowedFrames.includes(timeframe)) {
    return res.status(400).json({ error: 'Unsupported symbol or timeframe.' });
  }

  try {
    const url = new URL(MARKET_DATA_API_URL);
    url.searchParams.set('symbol', symbol);
    url.searchParams.set('timeframe', timeframe);
    const upstream = await fetch(url, {
      headers: {
        Authorization: `Bearer ${MARKET_DATA_API_KEY}`,
        'X-Market-Data-Provider': MARKET_DATA_PROVIDER,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!upstream.ok) {
      return res.status(502).json({ status: 'ERROR', message: 'Market-data provider request failed.', candles: [] });
    }
    const payload = await upstream.json();
    const candles = Array.isArray(payload.candles) ? payload.candles : [];
    const valid = candles.filter(c =>
      Number.isFinite(Number(c.time)) &&
      ['open', 'high', 'low', 'close'].every(k => Number.isFinite(Number(c[k])))
    ).map(c => ({
      time: Math.floor(Number(c.time)),
      open: Number(c.open), high: Number(c.high),
      low: Number(c.low), close: Number(c.close),
    })).sort((a, b) => a.time - b.time);

    if (!valid.length) {
      return res.status(502).json({ status: 'ERROR', message: 'Provider returned no valid candle data.', candles: [] });
    }
    return res.status(200).json({
      status: 'LIVE',
      provider: MARKET_DATA_PROVIDER,
      symbol,
      timeframe,
      timestamp: new Date().toISOString(),
      candles: valid,
    });
  } catch {
    return res.status(502).json({ status: 'ERROR', message: 'Could not reach the configured market-data provider.', candles: [] });
  }
}
