import React from 'react';
import {
  ArrowLeftRight,
  Landmark,
  Pencil,
  Plus,
  Trash2,
  Wallet,
} from 'lucide-react';
import { Account, AppState } from '../types/finance';
import { formatINR, getAccountBalance } from '../utils/finance';

interface AccountsViewProps {
  state: AppState;
  onAddAccount: () => void;
  onEditAccount: (account: Account) => void;
  onDeleteAccount: (id: string) => void;
  onOpenTransfer: () => void;
}

export const AccountsView: React.FC<AccountsViewProps> = ({
  state,
  onAddAccount,
  onEditAccount,
  onDeleteAccount,
  onOpenTransfer,
}) => {
  const totalLiquidity = state.accounts.reduce(
    (sum, acc) => sum + getAccountBalance(acc, state.transactions),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Bank Accounts & Cash
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Total liquid balance:{' '}
            <span className="font-mono-num font-bold text-slate-900 dark:text-slate-100">
              {formatINR(totalLiquidity)}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenTransfer}
            disabled={state.accounts.length < 2}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111622] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#182032] disabled:opacity-50 whitespace-nowrap"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>Transfer</span>
          </button>
          <button
            type="button"
            onClick={onAddAccount}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
            style={{ backgroundColor: 'var(--pro-accent)' }}
          >
            <Plus className="w-4 h-4" />
            <span>Add Account</span>
          </button>
        </div>
      </div>

      {state.accounts.length === 0 ? (
        <div className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No accounts added yet. Add a bank account or cash wallet to track
            balances.
          </p>
          <button
            type="button"
            onClick={onAddAccount}
            className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--pro-accent)' }}
          >
            Add First Account
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.accounts.map((acc) => {
            const liveBalance = getAccountBalance(acc, state.transactions);
            const txCount = state.transactions.filter(
              (t) => t.accountId === acc.id
            ).length;
            return (
              <div
                key={acc.id}
                className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#182032] text-slate-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      {acc.type === 'Cash' ? (
                        <Wallet className="w-5 h-5" />
                      ) : (
                        <Landmark className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                        {acc.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {acc.type} · {txCount}{' '}
                        {txCount === 1 ? 'entry' : 'entries'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditAccount(acc)}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      title="Edit account"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAccount(acc.id)}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500"
                      title="Delete account"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-baseline justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Current Balance
                  </span>
                  <span
                    className={`font-mono-num text-xl font-bold ${
                      liveBalance >= 0
                        ? 'text-slate-900 dark:text-white'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {formatINR(liveBalance)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
