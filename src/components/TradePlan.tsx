import React from 'react';
import { StrategyMap, SignalType } from '../types';
import { cn } from '../lib/utils';

interface Props {
  strategies: Partial<StrategyMap>;
  consolidated: SignalType;
}

const NAMES = ['SMC', 'ICT', 'Price Action', '4H Breakout'] as const;

export const TradePlan: React.FC<Props> = ({ strategies, consolidated }) => {
  const activeSigs = NAMES
    .map(n => strategies[n])
    .filter(s => s?.signal === consolidated);

  const avg = (fn: (s: { entry: number; sl: number; tp: number }) => number) =>
    activeSigs.length > 0
      ? activeSigs.reduce((a, s) => a + fn(s!), 0) / activeSigs.length
      : 0;

  const avgEntry = avg(s => s.entry);
  const avgSL    = avg(s => s.sl);
  const avgTP    = avg(s => s.tp);
  const rr = avgSL > 0 && avgEntry > 0 && Math.abs(avgEntry - avgSL) > 0
    ? Math.abs(avgTP - avgEntry) / Math.abs(avgEntry - avgSL)
    : 0;

  const conPalette: Record<SignalType, string> = {
    BUY:     'border-emerald-800/40 bg-emerald-950/30 text-emerald-400',
    SELL:    'border-red-800/40 bg-red-950/30 text-red-400',
    NEUTRAL: 'border-stone-700/40 bg-stone-900/30 text-stone-400',
  };

  const now = new Date();
  const hour = now.getUTCHours();
  const session =
    (hour >= 7  && hour < 10) ? 'London Killzone' :
    (hour >= 12 && hour < 15) ? 'New York Killzone' :
    (hour >= 20 || hour < 1)  ? 'Asian Killzone' :
    'Off-Session';

  return (
    <div className="space-y-3">
      <div className="text-[9px] font-black text-stone-600 uppercase tracking-widest px-1 flex items-center gap-2">
        <span className="text-amber-700">◎</span> TRADE PLAN
      </div>

      {/* Consolidated recommendation */}
      <div className={cn('rounded-xl border p-4', conPalette[consolidated])}>
        <div className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-1">Recommended Position</div>
        <div className="text-2xl font-black mb-3">{consolidated}</div>

        {consolidated !== 'NEUTRAL' && avgEntry > 0 ? (
          <div className="space-y-2 text-[12px]">
            {([['Entry', avgEntry, 'text-amber-400'], ['Stop Loss', avgSL, 'text-red-400'], ['Take Profit', avgTP, 'text-emerald-400']] as [string, number, string][]).map(([lbl, val, cls]) => (
              <div key={lbl} className="flex justify-between items-center">
                <span className="text-stone-500 font-bold">{lbl}</span>
                <span className={cn('font-black tabular-nums', cls)}>${val.toFixed(2)}</span>
              </div>
            ))}
            {rr > 0 && (
              <div className="flex justify-between items-center border-t border-stone-700/30 pt-2 mt-2">
                <span className="text-stone-500 font-bold">R:R Ratio</span>
                <span className={cn('font-black', rr >= 2 ? 'text-emerald-400' : rr >= 1 ? 'text-amber-400' : 'text-red-400')}>
                  1:{rr.toFixed(1)}
                </span>
              </div>
            )}
            <div className="flex justify-between items-center">
              <span className="text-stone-500 font-bold">Alignment</span>
              <span className="font-black text-amber-400">{activeSigs.length}/4 strategies</span>
            </div>
          </div>
        ) : (
          <p className="text-[11px] text-stone-400 leading-relaxed">
            Strategies are split. Wait for at least 3/4 confluence before entering a position.
          </p>
        )}
      </div>

      {/* Market context */}
      <div className="rounded-xl border border-stone-800/40 bg-stone-900/30 p-4">
        <div className="text-[9px] font-black text-stone-600 uppercase tracking-widest mb-3">MARKET CONTEXT</div>
        <div className="space-y-2 text-[12px]">
          {[
            ['Asset',        'XAU/USD (Gold)'],
            ['Feed',         'Binance PAXG/USDT'],
            ['Session',      session],
            ['UTC Time',     now.toUTCString().slice(17, 25)],
            ['Strategies',   '4 Active'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <span className="text-stone-600 font-bold">{k}</span>
              <span className="text-stone-300 font-bold text-right">{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Risk reminder */}
      <div className="rounded-xl border border-amber-900/30 bg-amber-950/20 p-3">
        <div className="text-[9px] font-black text-amber-600 uppercase tracking-widest mb-1.5">⚠ RISK RULES</div>
        <ul className="space-y-1 text-[10px] text-stone-400 leading-relaxed">
          <li>• Never risk more than 1% per trade</li>
          <li>• Wait for 3/4 strategy alignment</li>
          <li>• SL at nearest swing high/low</li>
          <li>• Minimum 1:2 R:R before entering</li>
        </ul>
      </div>

      {/* Disclaimer */}
      <div className="rounded-xl border border-stone-800/30 bg-stone-900/20 p-3">
        <div className="text-[9px] font-black text-stone-600 uppercase tracking-widest mb-1">DISCLAIMER</div>
        <p className="text-[9px] text-stone-600 leading-relaxed">
          Algorithmic signals only. Not financial advice. Past performance ≠ future results. Always use proper risk management.
        </p>
      </div>
    </div>
  );
};
