import React, { useMemo } from 'react';
import { Candle } from '../types';
import { ema } from '../lib/utils';

interface Props {
  candles: Candle[];
  price: number | null;
}

export const CandleChart: React.FC<Props> = ({ candles, price }) => {
  const disp = useMemo(() => candles.slice(-60), [candles]);

  if (disp.length < 5) {
    return (
      <div className="w-full h-full flex items-center justify-center text-amber-500/30 text-xs tracking-widest font-mono">
        LOADING CHART DATA...
      </div>
    );
  }

  const W = 900, H = 300;
  const pad = { top: 24, right: 70, bottom: 32, left: 8 };
  const chartW = W - pad.left - pad.right;
  const chartH = H - pad.top - pad.bottom;

  const maxP = Math.max(...disp.map(c => c.h));
  const minP = Math.min(...disp.map(c => c.l));
  const range = maxP - minP || 1;
  const buffer = range * 0.05;

  const yScale = (v: number) => pad.top + chartH - ((v - minP + buffer) / (range + buffer * 2)) * chartH;
  const cw = chartW / disp.length;
  const xScale = (i: number) => pad.left + i * cw + cw / 2;

  // EMA 9 & 21
  const closes = disp.map(c => c.c);
  const ema9  = ema(closes, 9);
  const ema21 = ema(closes, 21);

  // Y-axis labels
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map(t => ({
    y: pad.top + chartH * t,
    val: maxP + buffer - t * (range + buffer * 2),
  }));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-full"
      style={{ fontFamily: 'Courier New, monospace' }}
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Grid lines */}
      {yTicks.map(({ y, val }) => (
        <g key={val}>
          <line x1={pad.left} y1={y} x2={W - pad.right} y2={y} stroke="#2a1800" strokeWidth="0.8" />
          <text x={W - pad.right + 4} y={y + 4} fontSize="9" fill="#7a5020">
            ${val.toFixed(1)}
          </text>
        </g>
      ))}

      {/* EMA 21 */}
      <polyline
        points={ema21.map((v, i) => `${xScale(i)},${yScale(v)}`).join(' ')}
        fill="none" stroke="#7c3aed" strokeWidth="1" opacity="0.5" strokeDasharray="6,3"
      />

      {/* EMA 9 */}
      <polyline
        points={ema9.map((v, i) => `${xScale(i)},${yScale(v)}`).join(' ')}
        fill="none" stroke="#f59e0b" strokeWidth="1.2" opacity="0.7" strokeDasharray="4,2"
      />

      {/* Candles */}
      {disp.map((c, i) => {
        const isBull = c.c >= c.o;
        const x = xScale(i);
        const openY  = yScale(c.o);
        const closeY = yScale(c.c);
        const highY  = yScale(c.h);
        const lowY   = yScale(c.l);
        const bodyH  = Math.max(Math.abs(closeY - openY), 1);
        const bodyY  = Math.min(openY, closeY);
        const col    = isBull ? '#22c55e' : '#ef4444';
        const opacity = i === disp.length - 1 ? 1 : 0.85;
        return (
          <g key={i} opacity={opacity}>
            <line x1={x} y1={highY} x2={x} y2={lowY} stroke={col} strokeWidth="0.8" />
            <rect
              x={x - cw * 0.38}
              y={bodyY}
              width={Math.max(cw * 0.76, 1)}
              height={bodyH}
              fill={col}
              fillOpacity={isBull ? 0.85 : 1}
              stroke={col}
              strokeWidth="0.4"
              rx="0.6"
            />
          </g>
        );
      })}

      {/* Current price line */}
      {price && price > 0 && (
        <>
          <line
            x1={pad.left} y1={yScale(price)} x2={W - pad.right} y2={yScale(price)}
            stroke="#fbbf24" strokeWidth="1" strokeDasharray="3,4" opacity="0.9"
          />
          <rect x={W - pad.right + 2} y={yScale(price) - 9} width={58} height={18} fill="#b45309" rx="3" />
          <text x={W - pad.right + 6} y={yScale(price) + 4} fontSize="9.5" fill="#fff" fontWeight="bold">
            ${price.toFixed(2)}
          </text>
        </>
      )}

      {/* Legend */}
      <g transform={`translate(${pad.left + 4}, ${pad.top - 8})`}>
        <line x1="0" y1="0" x2="18" y2="0" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="4,2" />
        <text x="22" y="4" fontSize="8" fill="#7a5020">EMA 9</text>
        <line x1="55" y1="0" x2="73" y2="0" stroke="#7c3aed" strokeWidth="1" strokeDasharray="6,3" />
        <text x="77" y="4" fontSize="8" fill="#7a5020">EMA 21</text>
      </g>
    </svg>
  );
};
