import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  CreditCard as CardIcon,
  FileText,
  Pencil,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import { AppState, CreditCard } from '../types/finance';
import { formatINR, getCardMetrics } from '../utils/finance';

interface CreditCardsViewProps {
  state: AppState;
  onAddCard: () => void;
  onEditCard: (card: CreditCard) => void;
  onDeleteCard: (id: string) => void;
  onAddCardExpense: (cardId: string) => void;
  onPayBill: (cardId: string) => void;
}

export const CreditCardsView: React.FC<CreditCardsViewProps> = ({
  state,
  onAddCard,
  onEditCard,
  onDeleteCard,
  onAddCardExpense,
  onPayBill,
}) => {
  const [selectedCardId, setSelectedCardId] = useState<string>(
    state.creditCards[0]?.id || ''
  );
  const [stmtTab, setStmtTab] = useState<'billed' | 'unbilled'>('billed');

  useEffect(() => {
    if (
      state.creditCards.length > 0 &&
      !state.creditCards.some((c) => c.id === selectedCardId)
    ) {
      setSelectedCardId(state.creditCards[0].id);
    }
  }, [state.creditCards, selectedCardId]);

  const dueAlerts = state.creditCards
    .map((cc) => ({ cc, m: getCardMetrics(cc, state.transactions) }))
    .filter(({ m }) => m.statementDue > 0 && (m.isOverdue || m.daysLeft <= 7));

  const hasOverdue = dueAlerts.some((a) => a.m.isOverdue);
  const selectedCard = state.creditCards.find((c) => c.id === selectedCardId);
  const selectedMetrics = selectedCard
    ? getCardMetrics(selectedCard, state.transactions)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Credit Cards & Statements
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track limits, utilization, billed/unbilled cycles, and pay card bills
          </p>
        </div>
        <button
          type="button"
          onClick={onAddCard}
          className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap self-start sm:self-auto"
          style={{ backgroundColor: 'var(--pro-accent)' }}
        >
          <Plus className="w-4 h-4" />
          <span>Add Credit Card</span>
        </button>
      </div>

      {/* Due-Date Reminder Banner */}
      {dueAlerts.length > 0 && (
        <div
          className={`rounded-2xl p-4 border flex items-start gap-3 ${
            hasOverdue
              ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-100'
              : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-100'
          }`}
        >
          <div className="mt-0.5 shrink-0">
            {hasOverdue ? (
              <AlertTriangle className="w-5 h-5 text-rose-500" />
            ) : (
              <Bell className="w-5 h-5 text-amber-500" />
            )}
          </div>
          <div className="text-xs space-y-1">
            <p className="font-bold text-sm">
              {hasOverdue
                ? 'Credit Card Overdue Alert'
                : 'Upcoming Credit Card Bill Reminder'}
            </p>
            <p className="font-mono-num">
              {dueAlerts
                .map(({ cc, m }) => {
                  const dText = m.isOverdue
                    ? 'OVERDUE'
                    : m.daysLeft === 0
                      ? 'Due Today'
                      : `Due in ${m.daysLeft}d`;
                  return `${cc.name}: ${formatINR(m.statementDue)} (${dText})`;
                })
                .join(' · ')}
            </p>
          </div>
        </div>
      )}

      {/* Credit Cards Grid */}
      {state.creditCards.length === 0 ? (
        <div className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No credit cards configured yet.
          </p>
          <button
            type="button"
            onClick={onAddCard}
            className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--pro-accent)' }}
          >
            Add First Credit Card
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {state.creditCards.map((cc) => {
            const m = getCardMetrics(cc, state.transactions);
            const isSelected = cc.id === selectedCardId;
            const isHighUtil = m.utilization > 30;
            const dueLabel =
              m.status === 'PAID IN FULL'
                ? `Settled · Next Stmt ${m.nextStmtStr}`
                : m.isOverdue
                  ? `OVERDUE (${Math.abs(m.daysLeft)}d ago)`
                  : m.daysLeft === 0
                    ? 'Due Today'
                    : `Due in ${m.daysLeft}d (${m.dueDateStr})`;

            return (
              <div
                key={cc.id}
                className={`bg-white dark:bg-[#111622] rounded-2xl p-5 border space-y-4 transition-colors ${
                  isSelected
                    ? 'border-emerald-500/70 dark:border-emerald-500/60'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-slate-900 dark:bg-[#1A2438] text-emerald-400 flex items-center justify-center shrink-0">
                      <CardIcon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                          {cc.name}
                        </h3>
                        <span
                          className={`text-xs font-semibold ${
                            m.status === 'PAID IN FULL'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : m.status === 'Partial'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          · {m.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                        Stmt {m.stmtDay}th (+{m.dueOffset}d) ·{' '}
                        <span
                          className={
                            m.isOverdue
                              ? 'text-rose-600 dark:text-rose-400 font-semibold'
                              : ''
                          }
                        >
                          {dueLabel}
                        </span>
                      </p>
                      {cc.lastPaidDate && (
                        <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono-num mt-0.5">
                          Last Paid: {formatINR(cc.lastPaidAmount || 0)} on{' '}
                          {cc.lastPaidDate}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditCard(cc)}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      title="Edit card"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCard(cc.id)}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500"
                      title="Delete card"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 3-Col Summary Strip */}
                <div className="grid grid-cols-3 gap-2 py-3 px-3 rounded-xl bg-slate-50 dark:bg-[#0A0D14] text-center">
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Limit
                    </p>
                    <p className="font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100">
                      {formatINR(cc.limit)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Outstanding
                    </p>
                    <p className="font-mono-num text-sm font-bold text-rose-600 dark:text-rose-400">
                      {formatINR(m.outstanding)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Available
                    </p>
                    <p className="font-mono-num text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      {formatINR(m.available)}
                    </p>
                  </div>
                </div>

                {/* Utilization Bar */}
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-500 dark:text-slate-400">
                      Credit Utilization
                    </span>
                    <span
                      className={`font-mono-num font-bold ${
                        isHighUtil
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {m.utilization}%{isHighUtil ? ' (High)' : ''}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isHighUtil ? 'bg-rose-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, m.utilization)}%` }}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => onAddCardExpense(cc.id)}
                    className="min-h-[40px] text-xs font-semibold rounded-xl bg-slate-100 dark:bg-[#182032] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#222D45] px-2 flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Spend</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedCardId(cc.id)}
                    className="min-h-[40px] text-xs font-semibold rounded-xl bg-slate-100 dark:bg-[#182032] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#222D45] px-2 flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Statement</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onPayBill(cc.id)}
                    className="min-h-[40px] text-xs font-semibold rounded-xl text-white px-2 flex items-center justify-center gap-1 whitespace-nowrap"
                    style={{ backgroundColor: 'var(--pro-accent)' }}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Pay Bill</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Statement Panel */}
      {selectedCard && selectedMetrics && (
        <div className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {selectedCard.name} — Statement & Bill
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num mt-0.5">
                Statement Day: {selectedMetrics.stmtDay}th · Next Stmt:{' '}
                {selectedMetrics.nextStmtStr} · Due Date:{' '}
                {selectedMetrics.dueDateStr}
                {selectedCard.notes ? ` · ${selectedCard.notes}` : ''}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 no-print">
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#0A0D14] p-1">
                <button
                  type="button"
                  onClick={() => setStmtTab('billed')}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    stmtTab === 'billed'
                      ? 'bg-white dark:bg-[#1B2335] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Billed ({selectedMetrics.billedTxs.length})
                </button>
                <button
                  type="button"
                  onClick={() => setStmtTab('unbilled')}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    stmtTab === 'unbilled'
                      ? 'bg-white dark:bg-[#1B2335] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Unbilled ({selectedMetrics.unbilledTxs.length})
                </button>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#182032] inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>

              <button
                type="button"
                onClick={() => onPayBill(selectedCard.id)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5"
                style={{ backgroundColor: 'var(--pro-accent)' }}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Pay Bill</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D121D]">
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Total Statement Due
              </p>
              <p className="font-mono-num text-lg font-bold text-slate-900 dark:text-white">
                {formatINR(selectedMetrics.statementDue)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Min Amount Due (5%)
              </p>
              <p className="font-mono-num text-lg font-bold text-amber-600 dark:text-amber-400">
                {formatINR(selectedMetrics.minDue)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Unbilled Balance
              </p>
              <p className="font-mono-num text-lg font-bold text-blue-600 dark:text-blue-400">
                {formatINR(selectedMetrics.unbilledExpenses)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Payment Status
              </p>
              <p
                className={`text-sm font-bold mt-1 ${
                  selectedMetrics.status === 'PAID IN FULL'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : selectedMetrics.status === 'Partial'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {selectedMetrics.status}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Description</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {(stmtTab === 'billed'
                  ? selectedMetrics.billedTxs
                  : selectedMetrics.unbilledTxs
                ).length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-8 text-center text-xs text-slate-400"
                    >
                      No {stmtTab} transactions found for this card.
                    </td>
                  </tr>
                ) : (
                  (stmtTab === 'billed'
                    ? selectedMetrics.billedTxs
                    : selectedMetrics.unbilledTxs
                  )
                    .slice()
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .map((tx) => (
                      <tr key={tx.id}>
                        <td className="px-5 py-3 font-mono-num text-xs text-slate-600 dark:text-slate-300">
                          {tx.date}
                        </td>
                        <td className="px-5 py-3 text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {tx.category}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-600 dark:text-slate-400">
                          {tx.note || '—'}
                        </td>
                        <td className="px-5 py-3 text-right font-mono-num font-bold text-rose-600 dark:text-rose-400">
                          {formatINR(tx.amount)}
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
