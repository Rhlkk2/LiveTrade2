import { Candle } from '../types';

const BASE = 'https://api.binance.com/api/v3';

/**
 * PAXG/USDT is Binance's tokenised gold — tracks XAU/USD spot closely (~0.05% deviation).
 * It is free, requires no API key, and streams via WebSocket.
 */
export const GOLD_SYMBOL = 'PAXGUSDT';
export const WS_ENDPOINT = `wss://stream.binance.com:9443/ws/${GOLD_SYMBOL.toLowerCase()}@ticker`;

export async function fetchCandles(interval: '1h' | '4h' | '15m' = '1h', limit = 100): Promise<Candle[]> {
  const url = `${BASE}/klines?symbol=${GOLD_SYMBOL}&interval=${interval}&limit=${limit}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Binance klines error: ${res.status}`);
  const raw: any[][] = await res.json();
  return raw.map(k => ({
    t: k[0],
    o: parseFloat(k[1]),
    h: parseFloat(k[2]),
    l: parseFloat(k[3]),
    c: parseFloat(k[4]),
    v: parseFloat(k[5]),
  }));
}

export async function fetchCurrentPrice(): Promise<number> {
  const res = await fetch(`${BASE}/ticker/price?symbol=${GOLD_SYMBOL}`);
  if (!res.ok) throw new Error(`Binance price error: ${res.status}`);
  const data = await res.json();
  return parseFloat(data.price);
}
