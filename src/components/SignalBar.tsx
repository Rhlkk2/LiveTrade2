import React from 'react';
import { motion } from 'motion/react';
import { StrategyMap, SignalType } from '../types';
import { cn } from '../lib/utils';

interface Props {
  strategies: Partial<StrategyMap>;
  consolidated: SignalType;
  avgConf: number;
}

const NAMES = ['SMC', 'ICT', 'Price Action', '4H Breakout'] as const;

export const SignalBar: React.FC<Props> = ({ strategies, consolidated, avgConf }) => {
  const buyCount  = NAMES.filter(n => strategies[n]?.signal === 'BUY').length;
  const sellCount = NAMES.filter(n => strategies[n]?.signal === 'SELL').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'border-b px-6 py-2.5 flex items-center gap-6 flex-wrap',
        consolidated === 'BUY'  ? 'border-emerald-900/30 bg-emerald-950/20' :
        consolidated === 'SELL' ? 'border-red-900/30 bg-red-950/20' :
        'border-stone-800/40 bg-stone-900/20'
      )}
    >
      <span className="text-[9px] font-black text-stone-600 uppercase tracking-widest shrink-0">CONFLUENCE</span>

      {NAMES.map(name => {
        const s = strategies[name];
        const sig = s?.signal ?? 'NEUTRAL';
        return (
          <div key={name} className="flex items-center gap-1.5">
            <span className="text-stone-500 text-[10px] font-bold">{name}</span>
            <span className={cn(
              'text-[10px] font-black px-1.5 py-0.5 rounded',
              sig === 'BUY'  ? 'bg-emerald-900/40 text-emerald-400' :
              sig === 'SELL' ? 'bg-red-900/40 text-red-400' :
              'bg-stone-800/40 text-stone-500'
            )}>{sig}</span>
            {s && <span className="text-[10px] font-mono text-amber-700/60">{s.confidence}%</span>}
          </div>
        );
      })}

      <div className="ml-auto text-[9px] text-stone-600 font-mono shrink-0">
        {buyCount} BUY · {sellCount} SELL · {NAMES.length - buyCount - sellCount} NEUTRAL · avg {avgConf}%
      </div>
    </motion.div>
  );
};
