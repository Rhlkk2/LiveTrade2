import React from 'react';

interface Props {
  history: number[];
}

export const PriceTicker: React.FC<Props> = ({ history }) => {
  if (history.length < 2) return null;
  const mn = Math.min(...history);
  const mx = Math.max(...history);
  const rng = mx - mn || 0.01;

  return (
    <div
      className="rounded-2xl border border-amber-900/20 p-4"
      style={{ background: 'rgba(10,5,0,0.7)' }}
    >
      <div className="text-[9px] font-black text-stone-600 uppercase tracking-widest mb-3">
        LIVE PRICE HISTORY — last {history.length} ticks
      </div>
      <div className="flex items-end gap-px h-10">
        {history.map((p, i) => {
          const pct = ((p - mn) / rng) * 100;
          const isLast = i === history.length - 1;
          return (
            <div key={i} className="flex-1 flex items-end h-full">
              <div
                className={`w-full rounded-t-sm transition-all duration-150 ${isLast ? 'bg-amber-400' : 'bg-amber-800/60'}`}
                style={{ height: `${Math.max(pct, 3)}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex justify-between mt-1.5">
        <span className="text-[9px] text-red-400/70 font-mono">${mn.toFixed(2)}</span>
        <span className="text-[9px] text-stone-600 font-mono">range ${(mx - mn).toFixed(2)}</span>
        <span className="text-[9px] text-emerald-400/70 font-mono">${mx.toFixed(2)}</span>
      </div>
    </div>
  );
};
