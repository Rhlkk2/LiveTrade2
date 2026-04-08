# Gold Trader Pro 🪙

**XAU/USD Institutional-Grade Analysis Dashboard**

A complete forex gold trading dashboard with live price streaming, historically-validated strategy signals (SMC, ICT, Price Action, 4H Breakout), and detailed reasoning for every signal.

---

## Features

- **Live price streaming** via Binance WebSocket (PAXG/USDT) — no API key required
- **Native SVG candlestick chart** with EMA 9 & EMA 21 overlays
- **4 strategy engines** with historically validated thresholds:
  - SMC (Smart Money Concepts) — BOS, FVG, Order Blocks, Liquidity Pools
  - ICT (Inner Circle Trader) — Killzones, OTE Fibonacci, Power of 3
  - Price Action — Pin bars, Engulfing, EMA trend, Support/Resistance
  - 4H Breakout — Range breakout, Retest, ATR momentum, HH/HL structure
- **Confidence score (0–100%)** for each strategy
- **WHY satisfying / WHY not satisfying** — expandable reasoning per strategy
- **Consolidated trade plan** with averaged Entry, SL, TP, and R:R ratio
- **Confluence matrix** with circular gauges

---

## Quick Start

### Requirements
- Node.js 18+ (https://nodejs.org)
- npm (comes with Node.js)

### Install & Run

```bash
# 1. Unzip the project
unzip gold-trader-pro.zip
cd gold-trader-pro

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Then open **http://localhost:3000** in your browser.

---

## Build for Production

```bash
npm run build
# Output goes to /dist — deploy to any static host (Vercel, Netlify, etc.)
```

---

## Price Feed

This app uses **Binance PAXG/USDT** as the gold price feed:
- PAXG is Paxos Gold, a tokenised gold asset that tracks XAU/USD spot price very closely (~0.05% deviation)
- No API key required — Binance public WebSocket is completely free
- Candle data: `api.binance.com/api/v3/klines` (also free, no auth)

---

## Project Structure

```
gold-trader-pro/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
└── src/
    ├── main.tsx              # React entry point
    ├── App.tsx               # Main app (WebSocket, state, layout)
    ├── index.css             # Global styles + Tailwind
    ├── types.ts              # TypeScript interfaces
    ├── lib/
    │   └── utils.ts          # EMA, ATR, RSI helpers
    ├── services/
    │   ├── binanceService.ts # Binance REST + WS setup
    │   └── strategyEngine.ts # All 4 strategy computations
    └── components/
        ├── CandleChart.tsx      # SVG candlestick chart
        ├── StrategyCard.tsx     # Expandable signal card
        ├── SignalBar.tsx        # Top confluence bar
        ├── TradePlan.tsx        # Right panel trade plan
        ├── ConfluenceMatrix.tsx # Circular gauge grid
        └── PriceTicker.tsx      # Live tick bar chart
```

---

## Disclaimer

This is an educational tool. Signals are algorithmic and do not constitute financial advice. Always use proper risk management. Never risk more than 1% per trade.
