import React from 'react';
import { StrategyMap } from '../types';

interface Props {
  strategies: Partial<StrategyMap>;
}

const NAMES = ['SMC', 'ICT', 'Price Action', '4H Breakout'] as const;

function CircleGauge({ conf, signal }: { conf: number; signal: string }) {
  const col = signal === 'BUY' ? '#22c55e' : signal === 'SELL' ? '#ef4444' : '#78716c';
  const r = 15.9;
  const circ = 2 * Math.PI * r;
  const dash = (conf / 100) * circ;
  return (
    <svg viewBox="0 0 36 36" className="w-12 h-12">
      <circle cx="18" cy="18" r={r} fill="none" stroke="#1c1917" strokeWidth="3" />
      <circle
        cx="18" cy="18" r={r}
        fill="none" stroke={col} strokeWidth="3"
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeLinecap="round"
        transform="rotate(-90 18 18)"
        style={{ transition: 'stroke-dasharray 1s ease' }}
      />
      <text x="18" y="22" textAnchor="middle" fontSize="7.5" fill={col} fontWeight="900" fontFamily="monospace">
        {conf}%
      </text>
    </svg>
  );
}

export const ConfluenceMatrix: React.FC<Props> = ({ strategies }) => (
  <div className="rounded-2xl border border-amber-900/20 p-4" style={{ background: 'rgba(10,5,0,0.7)' }}>
    <div className="text-[9px] font-black text-stone-600 uppercase tracking-widest mb-3">
      STRATEGY CONFLUENCE MATRIX
    </div>
    <div className="grid grid-cols-4 gap-2">
      {NAMES.map(name => {
        const s = strategies[name];
        if (!s) {
          return (
            <div key={name} className="rounded-xl border border-stone-800/40 bg-stone-900/30 p-3 text-center animate-pulse">
              <div className="h-12 w-12 bg-stone-800 rounded-full mx-auto mb-2" />
              <div className="h-2 bg-stone-800 rounded mx-auto w-16" />
            </div>
          );
        }
        const col = s.signal === 'BUY' ? '#22c55e' : s.signal === 'SELL' ? '#ef4444' : '#78716c';
        return (
          <div key={name} className="rounded-xl border border-stone-800/40 bg-stone-900/30 p-3 text-center">
            <div className="text-[9px] font-black text-stone-500 uppercase tracking-widest mb-2 truncate">{name}</div>
            <div className="flex justify-center mb-1">
              <CircleGauge conf={s.confidence} signal={s.signal} />
            </div>
            <div className="text-[9px] font-black" style={{ color: col }}>{s.signal}</div>
          </div>
        );
      })}
    </div>
  </div>
);
