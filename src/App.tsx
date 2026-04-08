import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, Activity, BarChart2, Layers } from 'lucide-react';

import { Candle, StrategyMap, SignalType } from './types';
import { fetchCandles, WS_ENDPOINT } from './services/binanceService';
import { computeSMC, computeICT, computePriceAction, compute4HBreakout } from './services/strategyEngine';

import { CandleChart }      from './components/CandleChart';
import { StrategyCard }     from './components/StrategyCard';
import { SignalBar }        from './components/SignalBar';
import { TradePlan }        from './components/TradePlan';
import { ConfluenceMatrix } from './components/ConfluenceMatrix';
import { PriceTicker }      from './components/PriceTicker';

const STRATEGY_NAMES = ['SMC', 'ICT', 'Price Action', '4H Breakout'] as const;
type Interval = '15m' | '1h' | '4h';

export default function App() {
  const [price,        setPrice]      = useState<number | null>(null);
  const [prevPrice,    setPrev]       = useState<number | null>(null);
  const [candles,      setCandles]    = useState<Candle[]>([]);
  const [strategies,   setStrats]     = useState<Partial<StrategyMap>>({});
  const [priceHistory, setPriceHist]  = useState<number[]>([]);
  const [wsStatus,     setWsStatus]   = useState<'CONNECTING' | 'LIVE' | 'RECONNECTING'>('CONNECTING');
  const [lastUpdated,  setLastUpdated]= useState<Date | null>(null);
  const [refreshing,   setRefreshing] = useState(false);
  const [interval,     setInterval_]  = useState<Interval>('1h');
  const [activeTab,    setActiveTab]  = useState<'chart' | 'matrix'>('chart');
  const [priceFlash,   setPriceFlash] = useState<'up' | 'down' | null>(null);

  const wsRef          = useRef<WebSocket | null>(null);
  const liveCandle     = useRef<Candle | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashTimer     = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Fetch candles ──────────────────────────────────────────────────────────
  const loadCandles = useCallback(async (iv: Interval = interval) => {
    try {
      const data = await fetchCandles(iv, 100);
      setCandles(data);
      liveCandle.current = null; // reset live candle on timeframe change
    } catch (e) {
      console.error('Candle fetch failed:', e);
    }
  }, [interval]);

  // ── WebSocket ──────────────────────────────────────────────────────────────
  const connect = useCallback(() => {
    if (wsRef.current) { wsRef.current.onclose = null; wsRef.current.close(); }
    setWsStatus('CONNECTING');
    const ws = new WebSocket(WS_ENDPOINT);
    wsRef.current = ws;

    ws.onopen  = () => setWsStatus('LIVE');
    ws.onerror = () => ws.close();
    ws.onclose = () => {
      setWsStatus('RECONNECTING');
      reconnectTimer.current = setTimeout(connect, 3000);
    };

    ws.onmessage = (ev) => {
      try {
        const d    = JSON.parse(ev.data);
        const newP = parseFloat(d.c);
        if (isNaN(newP)) return;

        setPrice(cur => {
          if (cur !== null) {
            const dir = newP > cur ? 'up' : newP < cur ? 'down' : null;
            if (dir) {
              setPriceFlash(dir);
              if (flashTimer.current) clearTimeout(flashTimer.current);
              flashTimer.current = setTimeout(() => setPriceFlash(null), 500);
            }
          }
          setPrev(cur);
          return newP;
        });
        setPriceHist(h => [...h.slice(-79), newP]);
        setLastUpdated(new Date());

        const now = Date.now();
        if (!liveCandle.current) {
          liveCandle.current = { t: now, o: newP, h: newP, l: newP, c: newP, v: 0 };
        } else {
          liveCandle.current.c = newP;
          liveCandle.current.h = Math.max(liveCandle.current.h, newP);
          liveCandle.current.l = Math.min(liveCandle.current.l, newP);
        }
      } catch {}
    };
  }, []);

  // ── Boot ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    loadCandles(interval);
    connect();
    const ci = setInterval(() => loadCandles(interval), 5 * 60 * 1000);
    return () => {
      clearInterval(ci);
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      if (flashTimer.current) clearTimeout(flashTimer.current);
      if (wsRef.current) { wsRef.current.onclose = null; wsRef.current.close(); }
    };
  }, []); // run once on mount

  // ── Reload candles when interval changes ───────────────────────────────────
  useEffect(() => { loadCandles(interval); }, [interval]);

  // ── Run strategies ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!price || candles.length < 20) return;
    const all = liveCandle.current ? [...candles, liveCandle.current] : candles;
    setStrats({
      SMC:            computeSMC(all, price),
      ICT:            computeICT(all, price),
      'Price Action': computePriceAction(all, price),
      '4H Breakout':  compute4HBreakout(all, price),
    });
  }, [price, candles]);

  // ── Derived ────────────────────────────────────────────────────────────────
  const stratList    = Object.values(strategies);
  const buyCount     = stratList.filter(s => s?.signal === 'BUY').length;
  const sellCount    = stratList.filter(s => s?.signal === 'SELL').length;
  const avgConf      = stratList.length
    ? Math.round(stratList.reduce((a, s) => a + (s?.confidence ?? 0), 0) / stratList.length)
    : 0;
  const consolidated: SignalType =
    buyCount > sellCount ? 'BUY' : sellCount > buyCount ? 'SELL' : 'NEUTRAL';

  const dir        = price && prevPrice ? (price > prevPrice ? 'up' : price < prevPrice ? 'down' : 'flat') : 'flat';
  const dirColor   = dir === 'up' ? 'text-emerald-400' : dir === 'down' ? 'text-red-400' : 'text-amber-300';
  const dirArrow   = dir === 'up' ? '▲' : dir === 'down' ? '▼' : '—';
  const flashClass = priceFlash === 'up' ? 'flash-up' : priceFlash === 'down' ? 'flash-down' : '';

  const conPalette: Record<SignalType, string> = {
    BUY:     'text-emerald-400 border-emerald-700/40 bg-emerald-950/20',
    SELL:    'text-red-400 border-red-700/40 bg-red-950/20',
    NEUTRAL: 'text-stone-400 border-stone-600/30 bg-stone-800/20',
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadCandles(interval);
    setTimeout(() => setRefreshing(false), 800);
  };

  const INTERVALS: Interval[] = ['15m', '1h', '4h'];

  return (
    <div
      className="min-h-screen text-stone-100 relative overflow-x-hidden"
      style={{ background: 'linear-gradient(135deg, #0a0500 0%, #120900 40%, #0d0600 70%, #080300 100%)' }}
    >
      {/* Ambient top glow */}
      <div className="fixed inset-0 pointer-events-none z-0" style={{
        background: 'radial-gradient(ellipse 60% 35% at 50% 0%, rgba(251,191,36,0.05) 0%, transparent 70%)',
      }} />

      {/* ── HEADER ─────────────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-20 border-b border-amber-900/30 px-6 py-4"
        style={{ background: 'rgba(8,3,0,0.92)', backdropFilter: 'blur(20px)' }}
      >
        <div className="max-w-screen-2xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
              style={{ background: 'linear-gradient(135deg, #b45309, #78350f)', boxShadow: '0 0 20px rgba(180,83,9,0.3)' }}>
              ⬡
            </div>
            <div>
              <h1 className="font-black text-amber-400 tracking-tight text-lg leading-none"
                style={{ fontFamily: 'Georgia, serif', letterSpacing: '-0.02em' }}>
                GOLD TRADER PRO
              </h1>
              <p className="text-stone-500 text-[10px] font-bold tracking-widest uppercase mt-0.5">
                XAU/USD · Institutional-Grade Analysis
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Timeframe selector */}
            <div className="flex items-center gap-1 bg-stone-900/60 border border-stone-700/40 rounded-xl p-1">
              {INTERVALS.map(iv => (
                <button
                  key={iv}
                  onClick={() => setInterval_(iv)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-black tracking-widest uppercase transition-all ${
                    interval === iv
                      ? 'bg-amber-700/60 text-amber-300 border border-amber-600/40'
                      : 'text-stone-500 hover:text-stone-300'
                  }`}
                >
                  {iv}
                </button>
              ))}
            </div>

            {/* Live price */}
            <div className={`px-4 py-2 rounded-xl border border-stone-700/40 bg-stone-900/50 text-right ${flashClass}`}>
              <div className="text-[9px] text-stone-500 font-bold uppercase tracking-widest">XAU/USD SPOT</div>
              <div className={`font-black text-xl tabular-nums leading-none ${dirColor}`}
                style={{ fontFamily: 'Courier New, monospace' }}>
                {dirArrow} {price ? `$${price.toFixed(2)}` : '---'}
              </div>
              {lastUpdated && (
                <div className="text-[8px] text-stone-600 font-mono">{lastUpdated.toLocaleTimeString()}</div>
              )}
            </div>

            {/* WS status */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-black tracking-widest uppercase ${
              wsStatus === 'LIVE'
                ? 'border-emerald-700/40 bg-emerald-900/20 text-emerald-400'
                : 'border-amber-700/40 bg-amber-900/20 text-amber-400'
            }`}>
              <div className={`w-1.5 h-1.5 rounded-full live-dot ${wsStatus === 'LIVE' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              {wsStatus}
            </div>

            {/* Consolidated */}
            <div className={`px-4 py-2 rounded-xl border text-center ${conPalette[consolidated]}`}>
              <div className="text-[9px] font-black uppercase tracking-widest opacity-60">Signal</div>
              <div className="font-black text-xl leading-none tracking-wider">{consolidated}</div>
              <div className="text-[9px] opacity-60 font-bold">{avgConf}% conf</div>
            </div>

            {/* Refresh */}
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2.5 rounded-xl border border-stone-700/40 hover:border-amber-700/40 bg-stone-900/40 hover:bg-amber-900/20 text-stone-500 hover:text-amber-400 transition-all disabled:opacity-40"
              title="Refresh candle data"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {/* ── SIGNAL BAR ─────────────────────────────────────────────────────── */}
      <SignalBar strategies={strategies} consolidated={consolidated} avgConf={avgConf} />

      {/* ── MAIN LAYOUT ────────────────────────────────────────────────────── */}
      <div className="max-w-screen-2xl mx-auto px-6 py-5 flex gap-5 relative z-10">

        {/* LEFT: Strategy cards */}
        <aside className="w-80 shrink-0 space-y-3">
          <div className="text-[9px] font-black text-stone-600 uppercase tracking-widest px-1 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="text-amber-700">◈</span> STRATEGY SIGNALS
            </span>
            <span className="text-stone-700">tap ▼ to expand</span>
          </div>
          {STRATEGY_NAMES.map((name, i) => (
            <StrategyCard
              key={name}
              name={name}
              result={strategies[name as keyof StrategyMap]}
              index={i}
            />
          ))}
        </aside>

        {/* CENTER: Tabs → Chart / Matrix */}
        <main className="flex-1 min-w-0 space-y-4">
          {/* Tab switcher */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('chart')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-[11px] font-black uppercase tracking-wider transition-all ${
                activeTab === 'chart'
                  ? 'border-amber-700/50 bg-amber-900/20 text-amber-400'
                  : 'border-stone-700/30 bg-stone-900/30 text-stone-500 hover:text-stone-300'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" /> Live Chart
            </button>
            <button
              onClick={() => setActiveTab('matrix')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-[11px] font-black uppercase tracking-wider transition-all ${
                activeTab === 'matrix'
                  ? 'border-amber-700/50 bg-amber-900/20 text-amber-400'
                  : 'border-stone-700/30 bg-stone-900/30 text-stone-500 hover:text-stone-300'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> Confluence Matrix
            </button>
            <div className="ml-auto flex items-center gap-2 text-[9px] text-stone-600 font-mono">
              <Activity className="w-3 h-3" />
              {candles.length} candles · {interval} interval
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'chart' ? (
              <motion.div
                key="chart"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {/* Candlestick chart */}
                <div
                  className="rounded-2xl border border-amber-900/30 overflow-hidden"
                  style={{ background: 'rgba(6,2,0,0.95)', backdropFilter: 'blur(12px)' }}
                >
                  <div className="flex items-center justify-between px-5 py-3 border-b border-amber-900/20">
                    <div className="flex items-center gap-3">
                      <span className="text-amber-500 font-black tracking-wider">XAU/USD</span>
                      <span className="text-stone-600 text-[10px] font-bold uppercase tracking-wider">
                        {interval} Candlestick · Live
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[9px] text-stone-600 font-mono">
                      <span className="flex items-center gap-1">
                        <span className="w-4 border-t border-dashed border-amber-500/50 inline-block" />
                        EMA 9
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-4 border-t border-dashed border-purple-500/50 inline-block" />
                        EMA 21
                      </span>
                      <span>· Binance PAXG/USDT</span>
                    </div>
                  </div>
                  <div className="h-72 px-2 py-2">
                    <CandleChart candles={candles} price={price} />
                  </div>
                </div>

                {/* Price tick history */}
                <PriceTicker history={priceHistory} />
              </motion.div>
            ) : (
              <motion.div
                key="matrix"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <ConfluenceMatrix strategies={strategies} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* RIGHT: Trade plan */}
        <aside className="w-64 shrink-0">
          <TradePlan strategies={strategies} consolidated={consolidated} />
        </aside>
      </div>
    </div>
  );
}
