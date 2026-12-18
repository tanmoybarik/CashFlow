import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  CreditCard as CardIcon,
  PiggyBank,
  Plus,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  AppState,
  DashboardPeriod,
  TabId,
} from '../types/finance';
import {
  filterTransactionsByPeriod,
  formatINR,
  getAccountBalance,
  getCardMetrics,
  getPaymentMethodName,
  PRO_TIPS,
} from '../utils/finance';
import { CategoryBreakdown, TrendBarChart } from './Charts';

interface DashboardViewProps {
  state: AppState;
  period: DashboardPeriod;
  onPeriodChange: (p: DashboardPeriod) => void;
  selectedDate: string;
  onDateChange: (d: string) => void;
  selectedMonth: string;
  onMonthChange: (m: string) => void;
  selectedYear: number;
  onYearChange: (y: number) => void;
  onNavigate: (tab: TabId) => void;
  onOpenAddTx: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  period,
  onPeriodChange,
  selectedDate,
  onDateChange,
  selectedMonth,
  onMonthChange,
  selectedYear,
  onYearChange,
  onNavigate,
  onOpenAddTx,
}) => {
  const filteredTxs = useMemo(
    () =>
      filterTransactionsByPeriod(
        state.transactions,
        period,
        selectedDate,
        selectedMonth,
        selectedYear
      ),
    [state.transactions, period, selectedDate, selectedMonth, selectedYear]
  );

  const metrics = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let totalSavings = 0;
    let totalRewards = 0;

    filteredTxs.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') totalIncome += amt;
      else if (tx.type === 'expense') totalExpense += amt;
      else if (tx.type === 'savings') totalSavings += amt;
      else if (tx.type === 'reward') totalRewards += amt;
    });

    const totalBankBalance = state.accounts.reduce(
      (sum, acc) => sum + getAccountBalance(acc, state.transactions),
      0
    );
    const savingsRate =
      totalIncome > 0
        ? Math.max(
            0,
            Math.round(((totalIncome - totalExpense) / totalIncome) * 100)
          )
        : 0;

    let totalCCDue = 0;
    let totalCCLimit = 0;
    const dueAlerts: { name: string; due: number; daysLeft: number; isOverdue: boolean }[] = [];

    state.creditCards.forEach((cc) => {
      const m = getCardMetrics(cc, state.transactions);
      totalCCDue += m.outstanding;
      totalCCLimit += Number(cc.limit) || 0;
      if (m.statementDue > 0 && (m.isOverdue || m.daysLeft <= 7)) {
        dueAlerts.push({
          name: cc.name,
          due: m.statementDue,
          daysLeft: m.daysLeft,
          isOverdue: m.isOverdue,
        });
      }
    });

    const overallCCUtil =
      totalCCLimit > 0 ? Math.round((totalCCDue / totalCCLimit) * 100) : 0;
    const expenseRatio =
      totalIncome > 0 ? (totalExpense / totalIncome) * 100 : 0;

    return {
      totalIncome,
      totalExpense,
      totalSavings,
      totalRewards,
      totalBankBalance,
      savingsRate,
      totalCCDue,
      overallCCUtil,
      expenseRatio,
      dueAlerts,
    };
  }, [filteredTxs, state.accounts, state.creditCards, state.transactions]);

  const recentTxs = useMemo(
    () =>
      [...filteredTxs]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 6),
    [filteredTxs]
  );

  const availableYears = useMemo(() => {
    const yrs = new Set<number>([new Date().getFullYear()]);
    state.transactions.forEach((t) => {
      const y = Number(t.date.slice(0, 4));
      if (y) yrs.add(y);
    });
    return Array.from(yrs).sort((a, b) => b - a);
  }, [state.transactions]);

  const hasOverdueCC = metrics.dueAlerts.some((a) => a.isOverdue);
  const tip = PRO_TIPS[selectedYear % PRO_TIPS.length];

  const periodLabel =
    period === 'daily'
      ? `Day · ${selectedDate}`
      : period === 'monthly'
        ? `Month · ${selectedMonth}`
        : period === 'yearly'
          ? `Year · ${selectedYear}`
          : 'All-Time Ledger';

  return (
    <div className="space-y-6">
      {/* Period Selector & Date Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0A0D14] rounded-xl overflow-x-auto no-scrollbar">
          {(
            [
              ['daily', 'Daily'],
              ['monthly', 'Monthly'],
              ['yearly', 'Yearly'],
              ['all', 'All Time'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onPeriodChange(id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                period === id
                  ? 'bg-white dark:bg-[#1A2234] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {period === 'daily' && (
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="min-h-[40px] text-xs font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          )}
          {period === 'monthly' && (
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => onMonthChange(e.target.value)}
              className="min-h-[40px] text-xs font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          )}
          {period === 'yearly' && (
            <select
              value={selectedYear}
              onChange={(e) => onYearChange(Number(e.target.value))}
              className="min-h-[40px] text-xs font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr} Fiscal View
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={onOpenAddTx}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-transform active:scale-[0.98]"
            style={{ backgroundColor: 'var(--pro-accent)' }}
          >
            <Plus className="w-4 h-4" />
            <span>Add Entry</span>
          </button>
        </div>
      </div>

      {/* Smart Alert Banner */}
      {metrics.dueAlerts.length > 0 ? (
        <div
          className={`rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            hasOverdueCC
              ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-100'
              : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-100'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                hasOverdueCC
                  ? 'bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-300'
                  : 'bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-300'
              }`}
            >
              {hasOverdueCC ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <Bell className="w-5 h-5" />
              )}
            </div>
            <div>
              <p className="text-sm font-bold">
                {hasOverdueCC
                  ? 'Credit Card Overdue Alert'
                  : 'Upcoming Credit Card Bill Reminder'}
              </p>
              <p className="text-xs opacity-90 mt-0.5 font-mono-num">
                {metrics.dueAlerts
                  .map(
                    (a) =>
                      `${a.name}: ${formatINR(a.due)} (${
                        a.isOverdue
                          ? 'Overdue'
                          : a.daysLeft === 0
                            ? 'Due Today'
                            : `Due in ${a.daysLeft}d`
                      })`
                  )
                  .join(' · ')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('creditcards')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold text-white whitespace-nowrap shrink-0 ${
              hasOverdueCC
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-amber-600 hover:bg-amber-700'
            }`}
          >
            View & Pay
          </button>
        </div>
      ) : metrics.expenseRatio >= 80 && metrics.totalIncome > 0 ? (
        <div className="rounded-2xl p-4 border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-100 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-300 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold">
              Spending Alert: {Math.round(metrics.expenseRatio)}% of income used
            </p>
            <p className="text-xs opacity-90 mt-0.5">
              Expenses in {periodLabel} have crossed 80% of recorded income.
              Review top categories below to protect your savings target.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl p-4 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              Pro Insight ·{' '}
            </span>
            {tip}
          </p>
        </div>
      )}

      {/* 6 KPI Metric Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <div className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Income
            </span>
            <ArrowUpRight className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="font-mono-num text-xl font-bold text-slate-900 dark:text-white truncate">
            {formatINR(metrics.totalIncome)}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
            {periodLabel}
          </p>
        </div>

        <div className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Expense
            </span>
            <ArrowDownRight className="w-4 h-4 text-rose-500" />
          </div>
          <p className="font-mono-num text-xl font-bold text-slate-900 dark:text-white truncate">
            {formatINR(metrics.totalExpense)}
          </p>
          <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 font-mono-num">
            {metrics.totalIncome > 0
              ? `${Math.round(metrics.expenseRatio)}% of income`
              : `${filteredTxs.filter((t) => t.type === 'expense').length} entries`}
          </p>
        </div>

        <div className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Savings
            </span>
            <PiggyBank className="w-4 h-4 text-blue-500" />
          </div>
          <p className="font-mono-num text-xl font-bold text-slate-900 dark:text-white truncate">
            {formatINR(metrics.totalSavings + metrics.totalRewards)}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-mono-num">
            Rewards {formatINR(metrics.totalRewards)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('accounts')}
          className="text-left bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl p-4 transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Bank Balance
            </span>
            <Wallet className="w-4 h-4 text-sky-500" />
          </div>
          <p className="font-mono-num text-xl font-bold text-slate-900 dark:text-white truncate">
            {formatINR(metrics.totalBankBalance)}
          </p>
          <p className="text-[11px] text-sky-600 dark:text-sky-400 mt-1">
            {state.accounts.length} active accounts
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('creditcards')}
          className="text-left bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl p-4 transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Card Due
            </span>
            <CardIcon className="w-4 h-4 text-violet-500" />
          </div>
          <p className="font-mono-num text-xl font-bold text-slate-900 dark:text-white truncate">
            {formatINR(metrics.totalCCDue)}
          </p>
          <p
            className={`text-[11px] mt-1 font-mono-num ${
              metrics.overallCCUtil > 30
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-violet-600 dark:text-violet-400'
            }`}
          >
            Utilization {metrics.overallCCUtil}%
          </p>
        </button>

        <div className="bg-slate-900 dark:bg-[#161F30] border border-slate-800 rounded-2xl p-4 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-300">
              Savings Rate
            </span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-mono-num text-xl font-bold">
            {metrics.savingsRate}%
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-700 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, metrics.savingsRate)}%`,
                backgroundColor: 'var(--pro-accent)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {period === 'daily'
                  ? '10-Day Daily Cashflow'
                  : period === 'monthly'
                    ? 'Weekly Cashflow'
                    : `${period === 'yearly' ? selectedYear : new Date().getFullYear()} Monthly Trend`}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Income vs Expense distribution
              </p>
            </div>
          </div>
          <TrendBarChart
            transactions={state.transactions}
            period={period}
            selectedDate={selectedDate}
            selectedMonth={selectedMonth}
            selectedYear={selectedYear}
          />
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Expense Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Top spending categories for {periodLabel}
            </p>
          </div>
          <CategoryBreakdown transactions={filteredTxs} />
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Recent Entries
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing latest activity in {periodLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('ledger')}
            className="min-h-[36px] text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline whitespace-nowrap"
          >
            Open Full Ledger
          </button>
        </div>

        {recentTxs.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No entries recorded for {periodLabel}.
            </p>
            <button
              type="button"
              onClick={onOpenAddTx}
              className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold text-white"
              style={{ backgroundColor: 'var(--pro-accent)' }}
            >
              Log First Entry
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {recentTxs.map((tx) => {
              const method = getPaymentMethodName(
                tx.accountId,
                state.accounts,
                state.creditCards
              );
              const isPos = tx.type === 'income' || tx.type === 'reward';
              return (
                <div
                  key={tx.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-[#161D2C] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {tx.note || tx.category}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      <span>{tx.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{method}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono-num">{tx.date}</span>
                    </p>
                  </div>
                  <span
                    className={`font-mono-num text-sm font-bold shrink-0 ${
                      isPos
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : tx.type === 'savings'
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isPos ? '+' : '-'}
                    {formatINR(tx.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
