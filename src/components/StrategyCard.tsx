import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StrategyResult } from '../types';
import { cn } from '../lib/utils';

interface Props {
  name: string;
  result: StrategyResult | undefined;
  index: number;
}

const ICONS: Record<string, string> = {
  'SMC':          '◈',
  'ICT':          '⬡',
  'Price Action': '◎',
  '4H Breakout':  '▲',
};

const DESCRIPTIONS: Record<string, string> = {
  'SMC':          'Smart Money Concepts — BOS, FVG, Order Blocks, Liquidity Pools',
  'ICT':          'Inner Circle Trader — Killzones, OTE Fibonacci, Power of 3',
  'Price Action': 'Pin bars, Engulfing patterns, EMA trend, Support/Resistance',
  '4H Breakout':  'Range breakout, Consolidation squeeze, Retest confirmation',
};

export const StrategyCard: React.FC<Props> = ({ name, result, index }) => {
  const [open, setOpen] = useState(false);

  const sig  = result?.signal    ?? 'NEUTRAL';
  const conf = result?.confidence ?? 0;

  const palette = {
    BUY:     {
      bar: 'bg-emerald-500', border: 'border-emerald-700/50',
      bg: 'bg-emerald-950/30', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      text: 'text-emerald-400', glow: 'shadow-lg shadow-emerald-900/30',
    },
    SELL:    {
      bar: 'bg-red-500', border: 'border-red-700/50',
      bg: 'bg-red-950/30', badge: 'bg-red-500/20 text-red-300 border-red-500/40',
      text: 'text-red-400', glow: 'shadow-lg shadow-red-900/30',
    },
    NEUTRAL: {
      bar: 'bg-stone-600', border: 'border-stone-700/40',
      bg: 'bg-stone-900/40', badge: 'bg-stone-700/30 text-stone-400 border-stone-600/30',
      text: 'text-stone-400', glow: '',
    },
  };
  const p = palette[sig];

  if (!result) {
    return (
      <div className="rounded-xl border border-stone-800/40 bg-stone-900/30 p-4 space-y-3 animate-pulse">
        <div className="flex justify-between">
          <div className="h-4 bg-stone-800 rounded w-24" />
          <div className="h-4 bg-stone-800 rounded w-12" />
        </div>
        <div className="h-2 bg-stone-800 rounded-full" />
        <div className="h-2 bg-stone-800 rounded-full w-3/4" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className={cn('rounded-xl border transition-all duration-300', p.border, p.bg, open && p.glow)}
    >
      <button
        className="w-full p-4 text-left focus:outline-none"
        onClick={() => setOpen(o => !o)}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-amber-500/80 text-base leading-none w-5 text-center">{ICONS[name]}</span>
            <span className="text-stone-100 font-bold text-sm tracking-wide">{name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={cn('text-[10px] font-black tracking-widest px-2 py-0.5 rounded-full border', p.badge)}>
              {sig}
            </span>
            <span className="text-stone-600 text-[9px]">{open ? '▲' : '▼'}</span>
          </div>
        </div>

        <div className="space-y-1.5 mb-3">
          <div className="flex justify-between items-center">
            <span className="text-stone-500 text-[10px] font-black uppercase tracking-widest">Confidence</span>
            <span className={cn('font-black text-sm tabular-nums', p.text)}>{conf}%</span>
          </div>
          <div className="h-2 bg-stone-800/80 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${conf}%` }}
              transition={{ duration: 1.2, ease: 'easeOut', delay: index * 0.1 }}
              className={cn('h-full rounded-full', p.bar)}
            />
          </div>
        </div>

        {sig !== 'NEUTRAL' && result.entry > 0 && (
          <div className="grid grid-cols-3 gap-1.5 mb-3">
            {([
              ['ENTRY', result.entry, 'text-amber-400'],
              ['SL',    result.sl,    'text-red-400'],
              ['TP',    result.tp,    'text-emerald-400'],
            ] as [string, number, string][]).map(([lbl, val, cls]) => (
              <div key={lbl} className="bg-stone-950/70 rounded-lg p-2 text-center border border-stone-800/40">
                <div className="text-[8px] font-black text-stone-500 uppercase tracking-widest mb-0.5">{lbl}</div>
                <div className={cn('text-[11px] font-black tabular-nums leading-none', cls)}>
                  ${(val as number).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="text-[10px] text-stone-600 leading-snug">{DESCRIPTIONS[name]}</p>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-4 border-t border-stone-700/20 pt-3">
              {result.reasons.length > 0 && (
                <div>
                  <div className="text-[9px] font-black text-emerald-400 uppercase tracking-widest mb-2">
                    ✓ WHY IT IS SATISFYING
                  </div>
                  <ul className="space-y-2">
                    {result.reasons.map((r, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex gap-2 text-[11px] text-stone-300 leading-snug"
                      >
                        <span className="text-emerald-500 shrink-0 mt-px font-bold">✓</span>
                        <span>{r}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              )}
              {result.failReasons.length > 0 && (
                <div>
                  <div className="text-[9px] font-black text-red-400 uppercase tracking-widest mb-2">
                    ✗ WHY IT IS NOT SATISFYING
                  </div>
                  <ul className="space-y-2">
                    {result.failReasons.map((r, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex gap-2 text-[11px] text-stone-400 leading-snug"
                      >
                        <span className="text-red-500 shrink-0 mt-px font-bold">✗</span>
                        <span>{r}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
