import React, { useMemo, useState } from 'react';
import { DashboardPeriod, Transaction } from '../types/finance';
import { formatDateISO, formatINR } from '../utils/finance';

interface TrendBarChartProps {
  transactions: Transaction[];
  period: DashboardPeriod;
  selectedDate: string;
  selectedMonth: string;
  selectedYear: number;
}

interface Bucket {
  label: string;
  income: number;
  expense: number;
  savings: number;
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const TrendBarChart: React.FC<TrendBarChartProps> = ({
  transactions,
  period,
  selectedDate,
  selectedMonth,
  selectedYear,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const buckets: Bucket[] = useMemo(() => {
    if (period === 'yearly' || period === 'all') {
      const targetYear =
        period === 'yearly' ? selectedYear : new Date().getFullYear();
      return MONTH_NAMES.map((name, idx) => {
        const prefix = `${targetYear}-${String(idx + 1).padStart(2, '0')}`;
        const txs = transactions.filter((t) => t.date.startsWith(prefix));
        return {
          label: name,
          income: txs
            .filter((t) => t.type === 'income' || t.type === 'reward')
            .reduce((s, t) => s + t.amount, 0),
          expense: txs
            .filter((t) => t.type === 'expense')
            .reduce((s, t) => s + t.amount, 0),
          savings: txs
            .filter((t) => t.type === 'savings')
            .reduce((s, t) => s + t.amount, 0),
        };
      });
    }

    if (period === 'daily') {
      // Show 10-day window ending on selectedDate
      const end = new Date(`${selectedDate}T12:00:00`);
      const list: Bucket[] = [];
      for (let i = 9; i >= 0; i--) {
        const d = new Date(end);
        d.setDate(d.getDate() - i);
        const iso = formatDateISO(d);
        const txs = transactions.filter((t) => t.date === iso);
        list.push({
          label: `${d.getDate()} ${MONTH_NAMES[d.getMonth()]}`,
          income: txs
            .filter((t) => t.type === 'income' || t.type === 'reward')
            .reduce((s, t) => s + t.amount, 0),
          expense: txs
            .filter((t) => t.type === 'expense')
            .reduce((s, t) => s + t.amount, 0),
          savings: txs
            .filter((t) => t.type === 'savings')
            .reduce((s, t) => s + t.amount, 0),
        });
      }
      return list;
    }

    // Monthly -> 4 weekly buckets inside selectedMonth
    const weeks: Bucket[] = [
      { label: 'Wk 1', income: 0, expense: 0, savings: 0 },
      { label: 'Wk 2', income: 0, expense: 0, savings: 0 },
      { label: 'Wk 3', income: 0, expense: 0, savings: 0 },
      { label: 'Wk 4+', income: 0, expense: 0, savings: 0 },
    ];
    transactions
      .filter((t) => t.date.startsWith(selectedMonth))
      .forEach((t) => {
        const day = Number(t.date.slice(8, 10)) || 1;
        const wIdx = Math.min(3, Math.floor((day - 1) / 7));
        if (t.type === 'income' || t.type === 'reward') {
          weeks[wIdx].income += t.amount;
        } else if (t.type === 'expense') {
          weeks[wIdx].expense += t.amount;
        } else if (t.type === 'savings') {
          weeks[wIdx].savings += t.amount;
        }
      });
    return weeks;
  }, [transactions, period, selectedDate, selectedMonth, selectedYear]);

  const maxVal = Math.max(
    1000,
    ...buckets.flatMap((b) => [b.income, b.expense])
  );

  const activeBucket = hoveredIdx !== null ? buckets[hoveredIdx] : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4 text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
            Income
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-rose-500 inline-block" />
            Expense
          </span>
        </div>
        {activeBucket ? (
          <div className="font-mono-num text-xs text-slate-700 dark:text-slate-200">
            <span className="font-semibold">{activeBucket.label}</span>
            <span className="mx-1.5 text-slate-400">·</span>
            <span className="text-emerald-600 dark:text-emerald-400">
              In {formatINR(activeBucket.income)}
            </span>
            <span className="mx-1.5 text-slate-400">·</span>
            <span className="text-rose-600 dark:text-rose-400">
              Out {formatINR(activeBucket.expense)}
            </span>
          </div>
        ) : (
          <span className="text-slate-400 dark:text-slate-500">
            Tap or hover a bar for exact values
          </span>
        )}
      </div>

      <div className="h-56 flex items-end gap-1.5 sm:gap-2.5 pt-4 pb-1 border-b border-slate-200 dark:border-slate-800">
        {buckets.map((b, idx) => {
          const incPct = Math.round((b.income / maxVal) * 100);
          const expPct = Math.round((b.expense / maxVal) * 100);
          const isHovered = hoveredIdx === idx;
          return (
            <button
              key={b.label}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => setHoveredIdx(idx === hoveredIdx ? null : idx)}
              className={`flex-1 h-full flex flex-col justify-end items-center gap-1.5 group rounded-lg px-0.5 transition-colors ${
                isHovered
                  ? 'bg-slate-100/80 dark:bg-slate-800/50'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
              }`}
              aria-label={`${b.label}: Income ${formatINR(b.income)}, Expense ${formatINR(b.expense)}`}
            >
              <div className="w-full flex-1 flex items-end justify-center gap-1">
                <div
                  className="w-2.5 sm:w-3.5 rounded-t-sm bg-emerald-500/90 dark:bg-emerald-400/90 transition-all duration-300"
                  style={{ height: `${b.income > 0 ? Math.max(4, incPct) : 0}%` }}
                />
                <div
                  className="w-2.5 sm:w-3.5 rounded-t-sm bg-rose-500/90 dark:bg-rose-400/90 transition-all duration-300"
                  style={{
                    height: `${b.expense > 0 ? Math.max(4, expPct) : 0}%`,
                  }}
                />
              </div>
              <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate max-w-full">
                {b.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface CategoryBreakdownProps {
  transactions: Transaction[];
}

const CAT_COLORS = [
  '#10B981',
  '#3B82F6',
  '#F59E0B',
  '#EC4899',
  '#8B5CF6',
  '#06B6D4',
  '#EF4444',
];

export const CategoryBreakdown: React.FC<CategoryBreakdownProps> = ({
  transactions,
}) => {
  const { items, total } = useMemo(() => {
    const map = new Map<string, number>();
    let sum = 0;
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const amt = Number(t.amount) || 0;
        map.set(t.category, (map.get(t.category) || 0) + amt);
        sum += amt;
      });
    const sorted = Array.from(map.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 6);
    return { items: sorted, total: sum };
  }, [transactions]);

  if (items.length === 0) {
    return (
      <div className="h-52 flex items-center justify-center text-sm text-slate-400 dark:text-slate-500">
        No expenses recorded in this period.
      </div>
    );
  }

  // SVG Donut calculation
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  let cumulativePct = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-32 h-32 shrink-0">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="14"
            className="text-slate-100 dark:text-slate-800"
          />
          {items.map((item, idx) => {
            const pct = total > 0 ? item.amount / total : 0;
            const dash = pct * circumference;
            const offset = -cumulativePct * circumference;
            cumulativePct += pct;
            return (
              <circle
                key={item.category}
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={CAT_COLORS[idx % CAT_COLORS.length]}
                strokeWidth="14"
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
            Total Spend
          </span>
          <span className="font-mono-num text-xs font-bold text-slate-900 dark:text-slate-100">
            {formatINR(total)}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {items.map((item, idx) => {
          const pct = total > 0 ? Math.round((item.amount / total) * 100) : 0;
          const color = CAT_COLORS[idx % CAT_COLORS.length];
          return (
            <div key={item.category} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200 font-medium truncate">
                  <span
                    className="w-2 h-2 rounded-xs shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span className="truncate">{item.category}</span>
                </span>
                <span className="font-mono-num text-slate-900 dark:text-slate-100 font-semibold shrink-0 ml-2">
                  {formatINR(item.amount)}
                  <span className="text-slate-400 dark:text-slate-500 font-normal ml-1.5">
                    {pct}%
                  </span>
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
