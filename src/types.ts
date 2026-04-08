export interface Candle {
  t: number;   // timestamp ms
  o: number;   // open
  h: number;   // high
  l: number;   // low
  c: number;   // close
  v: number;   // volume
}

export type SignalType = 'BUY' | 'SELL' | 'NEUTRAL';

export interface StrategyResult {
  signal: SignalType;
  confidence: number;       // 0–100
  reasons: string[];        // why it IS satisfied
  failReasons: string[];    // why it is NOT satisfied
  entry: number;
  sl: number;
  tp: number;
}

export interface StrategyMap {
  SMC: StrategyResult;
  ICT: StrategyResult;
  'Price Action': StrategyResult;
  '4H Breakout': StrategyResult;
}
