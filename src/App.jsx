import React, { useEffect, useRef, useState } from 'react';
import { CandlestickSeries, createChart } from 'lightweight-charts';

const symbols = [
  { id: 'XAUUSD', name: 'GOLD', detail: 'Gold / US Dollar' },
  { id: 'ETHUSD', name: 'ETHEREUM', detail: 'Ethereum / US Dollar' },
  { id: 'NIFTY', name: 'NIFTY 50', detail: 'NSE Index' },
];
const frames = ['3m', '5m', '15m', '30m', '1H', '4H', '1D'];

function makeDemoCandles() {
  const now = Math.floor(Date.now() / 1000);
  let price = 2650;
  return Array.from({ length: 90 }, (_, i) => {
    const open = price;
    const move = (Math.random() - 0.49) * 8;
    const close = open + move;
    const high = Math.max(open, close) + Math.random() * 3;
    const low = Math.min(open, close) - Math.random() * 3;
    price = close;
    return { time: now - (89 - i) * 300, open, high, low, close };
  });
}

function MarketChart({ symbol, timeframe }) {
  const host = useRef(null);
  useEffect(() => {
    if (!host.current) return;
    const chart = createChart(host.current, {
      width: host.current.clientWidth,
      height: 390,
      layout: { background: { color: '#0b1220' }, textColor: '#8996aa', fontFamily: 'Inter, sans-serif' },
      grid: { vertLines: { color: '#172235' }, horzLines: { color: '#172235' } },
      rightPriceScale: { borderColor: '#26344a' },
      timeScale: { borderColor: '#26344a', timeVisible: true, secondsVisible: false },
      crosshair: { mode: 0 },
    });
    const series = chart.addSeries(CandlestickSeries, {
      upColor: '#22c58b', downColor: '#ef5b68', borderUpColor: '#22c58b',
      borderDownColor: '#ef5b68', wickUpColor: '#22c58b', wickDownColor: '#ef5b68',
    });
    series.setData(makeDemoCandles());
    chart.timeScale().fitContent();
    const observer = new ResizeObserver(entries => {
      if (entries[0]) chart.applyOptions({ width: entries[0].contentRect.width });
    });
    observer.observe(host.current);
    return () => { observer.disconnect(); chart.remove(); };
  }, [symbol, timeframe]);
  return <div className="chart-host" ref={host} />;
}

function Metric({ label, value, sub }) {
  return <div className="metric"><span>{label}</span><strong>{value}</strong><small>{sub}</small></div>;
}

export default function App() {
  const [symbol, setSymbol] = useState('XAUUSD');
  const [timeframe, setTimeframe] = useState('5m');
  const [tab, setTab] = useState('Overview');
  const active = symbols.find(s => s.id === symbol);
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-mark">OP<span>R</span></div>
        <div className="brand-copy"><b>OP ROYAL</b><small>INSTITUTIONAL TERMINAL</small></div>
        <nav>{['Overview', 'Market Structure', 'Liquidity Map', 'Order Flow', 'Setups & Alerts', 'Journal', 'Settings'].map((item, i) =>
          <button key={item} className={tab === item ? 'nav-item active' : 'nav-item'} onClick={() => setTab(item)}>
            <span>{['◈','⌁','◎','▥','⚡','▤','⚙'][i]}</span>{item}
          </button>
        )}</nav>
        <div className="sidebar-bottom"><i className="status-dot" /> SYSTEM READY <small>v1.0.0 · DEMO UI</small></div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div><div className="eyebrow">MARKET INTELLIGENCE / {tab.toUpperCase()}</div><h1>{tab === 'Overview' ? 'Institutional Dashboard' : tab}</h1></div>
          <div className="top-actions"><span className="demo-pill">● DEMO DATA</span><button className="outline-btn" onClick={() => setTab('Settings')}>⚙ Configure API</button></div>
        </header>
        <section className="market-strip">
          {symbols.map(s => <button key={s.id} onClick={() => setSymbol(s.id)} className={symbol === s.id ? 'market-chip selected' : 'market-chip'}>
            <span>{s.name}</span><small>{s.detail}</small>
          </button>)}
        </section>
        <section className="metrics-grid">
          <Metric label="MARKET" value={active.name} sub="Selected instrument" />
          <Metric label="DATA STATUS" value="DEMO" sub="Live feed not connected" />
          <Metric label="MARKET BIAS" value="UNAVAILABLE" sub="Waiting for verified feed" />
          <Metric label="TRADE VERDICT" value="NO TRADE" sub="No validated setup" />
        </section>
        <section className="workspace-grid">
          <div className="panel chart-panel">
            <div className="panel-head">
              <div><span className="panel-kicker">PRICE ACTION</span><h2>{active.id} <em>· {active.detail}</em></h2></div>
              <div className="timeframes">{frames.map(f => <button key={f} onClick={() => setTimeframe(f)} className={timeframe === f ? 'chosen' : ''}>{f}</button>)}</div>
            </div>
            <div className="chart-legend"><span><i className="green-dot" /> Bullish candle</span><span><i className="red-dot" /> Bearish candle</span><b>Illustrative demo candles · Not live market prices</b></div>
            <MarketChart symbol={symbol} timeframe={timeframe} />
          </div>
          <div className="panel setup-panel">
            <div className="panel-head"><div><span className="panel-kicker">STRATEGY ENGINE</span><h2>Setup validation</h2></div><span className="muted-tag">STRICT MODE</span></div>
            {['HTF liquidity sweep','LTF MSS confirmation','Displacement','FVG / OB retest'].map((x, i) =>
              <div className="check-row" key={x}><span className="check-number">0{i + 1}</span><div><b>{x}</b><small>Awaiting verified market data</small></div><span className="pending">PENDING</span></div>
            )}
            <div className="verdict-box"><span>FINAL VERDICT</span><strong>NO TRADE</strong><small>No sweep + MSS confirmation verified.</small></div>
          </div>
        </section>
        <section className="lower-grid">
          <div className="panel"><div className="panel-head"><div><span className="panel-kicker">LIQUIDITY INTELLIGENCE</span><h2>Key liquidity levels</h2></div></div>
            <div className="empty-state"><span>◎</span><b>Liquidity data unavailable</b><small>Connect a compatible market-data provider to calculate BSL / SSL and liquidity pools.</small></div>
          </div>
          <div className="panel"><div className="panel-head"><div><span className="panel-kicker">ORDER FLOW</span><h2>Footprint & delta</h2></div></div>
            <div className="empty-state"><span>▥</span><b>Order-flow feed not connected</b><small>Footprint, bid/ask delta, CVD and order-book heatmap require suitable exchange data.</small></div>
          </div>
        </section>
        <footer>OP ROYAL INSTITUTIONAL DASHBOARD <span>Market data is illustrative until a verified provider is configured.</span></footer>
      </main>
    </div>
  );
}
