import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export interface KpiSummaryCardProps {
  id?: string;
  title: string;
  value: string | number;
  trendValue: string;
  trendLabel?: string;
  isPositive?: boolean;
  icon: React.ElementType;
  subText?: string;
  historicalPoints?: number[];
}

export const KpiSummaryCard: React.FC<KpiSummaryCardProps> = ({
  id,
  title,
  value,
  trendValue,
  trendLabel = 'vs last month',
  isPositive = true,
  icon: Icon,
  subText,
  historicalPoints = [40, 55, 62, 70, 85, 98]
}) => {
  // Normalize historical points for SVG sparkline
  const max = Math.max(...historicalPoints, 1);
  const min = Math.min(...historicalPoints, 0);
  const range = max - min || 1;
  const width = 80;
  const height = 28;

  const pointsString = historicalPoints
    .map((val, index) => {
      const x = (index / (historicalPoints.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 6) - 3;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div 
      id={id}
      className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm transition-all hover:border-zinc-300 dark:hover:border-zinc-700 flex flex-col justify-between group"
    >
      <div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            {title}
          </span>
          <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 group-hover:bg-zinc-200 dark:group-hover:bg-zinc-700/80 transition-colors">
            <Icon className="w-4 h-4" />
          </div>
        </div>

        <div className="text-3xl font-bold mt-3 text-zinc-900 dark:text-zinc-100 tracking-tight">
          {value}
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-end justify-between gap-2">
        <div>
          <div className={`flex items-center gap-1 text-xs font-semibold ${
            isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
          }`}>
            {isPositive ? (
              <ArrowUpRight className="w-3.5 h-3.5" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5" />
            )}
            <span>{trendValue}</span>
          </div>
          <span className="text-[11px] text-zinc-400 dark:text-zinc-500 block font-medium mt-0.5">
            {trendLabel}
          </span>
        </div>

        {/* Mini Sparkline Chart representing historical trend */}
        {historicalPoints && historicalPoints.length > 1 && (
          <div className="w-20 h-7 shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
              <polyline
                fill="none"
                stroke={isPositive ? '#10B981' : '#F43F5E'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={pointsString}
              />
            </svg>
          </div>
        )}
      </div>

      {subText && (
        <div className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-2 font-medium">
          {subText}
        </div>
      )}
    </div>
  );
};
