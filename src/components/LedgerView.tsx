import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  AppState,
  TRANSACTION_CATEGORIES,
  Transaction,
  TransactionType,
} from '../types/finance';
import { formatINR, getPaymentMethodName } from '../utils/finance';

interface LedgerViewProps {
  state: AppState;
  onAddTx: () => void;
  onEditTx: (tx: Transaction) => void;
  onDeleteTx: (id: string) => void;
  onNotify: (msg: string) => void;
}

type LedgerMode = 'entries' | 'daily' | 'yearly';

const MONTH_LABELS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const TYPE_LABELS: Record<TransactionType, string> = {
  income: 'Income',
  expense: 'Expense',
  savings: 'Saving',
  reward: 'Reward',
  cc_payment: 'CC Bill Paid',
};

const TYPE_TEXT_COLOR: Record<TransactionType, string> = {
  income: 'text-emerald-600 dark:text-emerald-400',
  expense: 'text-rose-600 dark:text-rose-400',
  savings: 'text-blue-600 dark:text-blue-400',
  reward: 'text-amber-600 dark:text-amber-400',
  cc_payment: 'text-violet-600 dark:text-violet-400',
};

export const LedgerView: React.FC<LedgerViewProps> = ({
  state,
  onAddTx,
  onEditTx,
  onDeleteTx,
  onNotify,
}) => {
  const [mode, setMode] = useState<LedgerMode>('entries');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');

  const availableYears = useMemo(() => {
    const yrs = new Set<string>([String(new Date().getFullYear())]);
    state.transactions.forEach((t) => yrs.add(t.date.slice(0, 4)));
    return Array.from(yrs).sort((a, b) => b.localeCompare(a));
  }, [state.transactions]);

  const [summaryYear, setSummaryYear] = useState<number>(
    new Date().getFullYear()
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.transactions
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (catFilter !== 'all' && tx.category !== catFilter) return false;
        if (yearFilter !== 'all' && !tx.date.startsWith(yearFilter))
          return false;
        if (!q) return true;
        const accName = getPaymentMethodName(
          tx.accountId,
          state.accounts,
          state.creditCards
        ).toLowerCase();
        return (
          (tx.note || '').toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q) ||
          accName.includes(q) ||
          tx.date.includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [
    state.transactions,
    state.accounts,
    state.creditCards,
    typeFilter,
    catFilter,
    yearFilter,
    search,
  ]);

  const dailyGroups = useMemo(() => {
    const map = new Map<
      string,
      { date: string; income: number; expense: number; txs: Transaction[] }
    >();
    filtered.forEach((tx) => {
      const existing = map.get(tx.date) || {
        date: tx.date,
        income: 0,
        expense: 0,
        txs: [],
      };
      if (tx.type === 'income' || tx.type === 'reward') {
        existing.income += tx.amount;
      } else if (tx.type === 'expense') {
        existing.expense += tx.amount;
      }
      existing.txs.push(tx);
      map.set(tx.date, existing);
    });
    return Array.from(map.values()).sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  }, [filtered]);

  const yearlyRows = useMemo(() => {
    return MONTH_LABELS.map((monthName, idx) => {
      const prefix = `${summaryYear}-${String(idx + 1).padStart(2, '0')}`;
      const txs = state.transactions.filter((t) => t.date.startsWith(prefix));
      const income = txs
        .filter((t) => t.type === 'income' || t.type === 'reward')
        .reduce((s, t) => s + t.amount, 0);
      const expense = txs
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + t.amount, 0);
      const savings = txs
        .filter((t) => t.type === 'savings')
        .reduce((s, t) => s + t.amount, 0);
      return {
        monthName,
        count: txs.length,
        income,
        expense,
        savings,
        net: income - expense,
      };
    });
  }, [state.transactions, summaryYear]);

  const yearlyTotals = useMemo(
    () =>
      yearlyRows.reduce(
        (acc, r) => ({
          income: acc.income + r.income,
          expense: acc.expense + r.expense,
          savings: acc.savings + r.savings,
          net: acc.net + r.net,
        }),
        { income: 0, expense: 0, savings: 0, net: 0 }
      ),
    [yearlyRows]
  );

  const exportCSV = () => {
    const headers = [
      'Date',
      'Type',
      'Category',
      'Account / Card',
      'Amount (INR)',
      'Note',
    ];
    const rows = filtered.map((tx) => {
      const accName = getPaymentMethodName(
        tx.accountId,
        state.accounts,
        state.creditCards
      );
      return [
        tx.date,
        tx.type,
        tx.category,
        `"${accName.replace(/"/g, '""')}"`,
        tx.amount,
        `"${(tx.note || '').replace(/"/g, '""')}"`,
      ].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rupeeflow-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Exported ledger to CSV.');
  };

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto no-scrollbar">
          {(
            [
              ['entries', 'All Entries'],
              ['daily', 'Daily Grouped'],
              ['yearly', 'Yearly Sheet'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                mode === id
                  ? 'bg-white dark:bg-[#1B2335] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportCSV}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111622] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#182032] whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={onAddTx}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
            style={{ backgroundColor: 'var(--pro-accent)' }}
          >
            <Plus className="w-4 h-4" />
            <span>Add Entry</span>
          </button>
        </div>
      </div>

      {mode !== 'yearly' ? (
        <>
          {/* Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes, category, card..."
                className="w-full min-h-[40px] pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="min-h-[40px] text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3 py-2 outline-none"
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
              <option value="savings">Saving</option>
              <option value="reward">Reward / Cashback</option>
              <option value="cc_payment">CC Bill Payment</option>
            </select>

            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="min-h-[40px] text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3 py-2 outline-none"
            >
              <option value="all">All Categories</option>
              {TRANSACTION_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="min-h-[40px] text-xs font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3 py-2 outline-none"
            >
              <option value="all">All Years</option>
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  Year {y}
                </option>
              ))}
            </select>
          </div>

          {mode === 'entries' ? (
            <div className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              {filtered.length === 0 ? (
                <div className="p-10 text-center space-y-3">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No matching transactions found.
                  </p>
                  <button
                    type="button"
                    onClick={onAddTx}
                    className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold text-white"
                    style={{ backgroundColor: 'var(--pro-accent)' }}
                  >
                    Add Transaction
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D121D] text-xs font-semibold text-slate-500 dark:text-slate-400">
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3">Category & Note</th>
                        <th className="px-4 py-3 hidden sm:table-cell">
                          Account / Card
                        </th>
                        <th className="px-4 py-3 text-right">Amount</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-sm">
                      {filtered.map((tx) => {
                        const accName = getPaymentMethodName(
                          tx.accountId,
                          state.accounts,
                          state.creditCards
                        );
                        const isPos =
                          tx.type === 'income' || tx.type === 'reward';
                        return (
                          <tr
                            key={tx.id}
                            className="hover:bg-slate-50 dark:hover:bg-[#161D2C] transition-colors"
                          >
                            <td className="px-4 py-3 font-mono-num text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                              {tx.date}
                            </td>
                            <td
                              className={`px-4 py-3 text-xs font-semibold whitespace-nowrap ${TYPE_TEXT_COLOR[tx.type]}`}
                            >
                              {TYPE_LABELS[tx.type]}
                            </td>
                            <td className="px-4 py-3 max-w-[220px]">
                              <p className="font-semibold text-slate-900 dark:text-slate-100 text-xs sm:text-sm truncate">
                                {tx.note || tx.category}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {tx.category}
                                <span className="sm:hidden"> · {accName}</span>
                              </p>
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300 hidden sm:table-cell whitespace-nowrap">
                              {accName}
                            </td>
                            <td
                              className={`px-4 py-3 text-right font-mono-num font-bold whitespace-nowrap ${TYPE_TEXT_COLOR[tx.type]}`}
                            >
                              {isPos ? '+' : '-'}
                              {formatINR(tx.amount)}
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => onEditTx(tx)}
                                  className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                                  title="Edit entry"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteTx(tx.id)}
                                  className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                                  title="Delete entry"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            /* Daily Grouped View */
            <div className="space-y-3">
              {dailyGroups.length === 0 ? (
                <div className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
                  No daily entries found.
                </div>
              ) : (
                dailyGroups.map((grp) => (
                  <div
                    key={grp.date}
                    className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
                  >
                    <div className="px-4 py-3 bg-slate-50 dark:bg-[#0D121D] border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                        <CalendarDays className="w-4 h-4 text-emerald-500" />
                        <span>{grp.date}</span>
                        <span className="text-slate-400 font-normal">
                          · {grp.txs.length}{' '}
                          {grp.txs.length === 1 ? 'entry' : 'entries'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs font-mono-num font-semibold">
                        {grp.income > 0 && (
                          <span className="text-emerald-600 dark:text-emerald-400">
                            +{formatINR(grp.income)}
                          </span>
                        )}
                        {grp.expense > 0 && (
                          <span className="text-rose-600 dark:text-rose-400">
                            -{formatINR(grp.expense)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      {grp.txs.map((tx) => {
                        const accName = getPaymentMethodName(
                          tx.accountId,
                          state.accounts,
                          state.creditCards
                        );
                        const isPos =
                          tx.type === 'income' || tx.type === 'reward';
                        return (
                          <div
                            key={tx.id}
                            className="px-4 py-3 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                                {tx.note || tx.category}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {TYPE_LABELS[tx.type]} · {tx.category} ·{' '}
                                {accName}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={`font-mono-num text-sm font-bold ${TYPE_TEXT_COLOR[tx.type]}`}
                              >
                                {isPos ? '+' : '-'}
                                {formatINR(tx.amount)}
                              </span>
                              <button
                                type="button"
                                onClick={() => onEditTx(tx)}
                                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white"
                                title="Edit"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      ) : (
        /* Yearly Summary Sheet */
        <div className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Yearly Financial Sheet
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Month-by-month income, expense, and savings breakdown
              </p>
            </div>
            <select
              value={summaryYear}
              onChange={(e) => setSummaryYear(Number(e.target.value))}
              className="min-h-[40px] text-xs font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3 py-2"
            >
              {availableYears.map((y) => (
                <option key={y} value={Number(y)}>
                  {y} Annual Report
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D121D] text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="px-4 py-3">Month</th>
                  <th className="px-4 py-3 text-right">Entries</th>
                  <th className="px-4 py-3 text-right">Income</th>
                  <th className="px-4 py-3 text-right">Expense</th>
                  <th className="px-4 py-3 text-right">Savings</th>
                  <th className="px-4 py-3 text-right">Net Cashflow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-xs sm:text-sm">
                {yearlyRows.map((row) => (
                  <tr
                    key={row.monthName}
                    className="hover:bg-slate-50 dark:hover:bg-[#161D2C]"
                  >
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                      {row.monthName}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num text-slate-500 dark:text-slate-400">
                      {row.count}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num text-emerald-600 dark:text-emerald-400 font-semibold">
                      {formatINR(row.income)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num text-rose-600 dark:text-rose-400 font-semibold">
                      {formatINR(row.expense)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num text-blue-600 dark:text-blue-400 font-semibold">
                      {formatINR(row.savings)}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-mono-num font-bold ${
                        row.net >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {row.net >= 0 ? '+' : ''}
                      {formatINR(row.net)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D121D] text-xs sm:text-sm font-bold">
                  <td className="px-4 py-3.5 text-slate-900 dark:text-white">
                    {summaryYear} Total
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono-num text-slate-500">
                    —
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono-num text-emerald-600 dark:text-emerald-400">
                    {formatINR(yearlyTotals.income)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono-num text-rose-600 dark:text-rose-400">
                    {formatINR(yearlyTotals.expense)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono-num text-blue-600 dark:text-blue-400">
                    {formatINR(yearlyTotals.savings)}
                  </td>
                  <td
                    className={`px-4 py-3.5 text-right font-mono-num ${
                      yearlyTotals.net >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {yearlyTotals.net >= 0 ? '+' : ''}
                    {formatINR(yearlyTotals.net)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
