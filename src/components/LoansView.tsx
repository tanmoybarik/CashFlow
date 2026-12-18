import React, { useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Landmark,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { AppState, Loan } from '../types/finance';
import { calculateEMI, formatINR } from '../utils/finance';

interface LoansViewProps {
  state: AppState;
  onAddLoan: () => void;
  onEditLoan: (loan: Loan) => void;
  onDeleteLoan: (id: string) => void;
  onRecordEMI: (loan: Loan) => void;
}

export const LoansView: React.FC<LoansViewProps> = ({
  state,
  onAddLoan,
  onEditLoan,
  onDeleteLoan,
  onRecordEMI,
}) => {
  const [simLoanId, setSimLoanId] = useState<string>(state.loans[0]?.id || '');
  const activeSimLoan =
    state.loans.find((l) => l.id === simLoanId) || state.loans[0];

  const [simRate, setSimRate] = useState<number>(
    activeSimLoan ? activeSimLoan.interestRate + 0.5 : 9.0
  );
  const [simTenure, setSimTenure] = useState<number>(
    activeSimLoan ? activeSimLoan.tenureMonths : 120
  );

  const handleSelectSimLoan = (id: string) => {
    setSimLoanId(id);
    const found = state.loans.find((l) => l.id === id);
    if (found) {
      setSimRate(Number((found.interestRate + 0.5).toFixed(2)));
      setSimTenure(found.tenureMonths);
    }
  };

  const simResults = useMemo(() => {
    if (!activeSimLoan) return null;
    const balance = activeSimLoan.remainingBalance;
    const curEmi = calculateEMI(
      balance,
      activeSimLoan.interestRate,
      simTenure
    );
    const newEmi = calculateEMI(balance, simRate, simTenure);
    const monthlyDelta = newEmi - curEmi;
    const totalCurInterest = Math.max(0, curEmi * simTenure - balance);
    const totalNewInterest = Math.max(0, newEmi * simTenure - balance);
    const interestDelta = totalNewInterest - totalCurInterest;

    return {
      curEmi,
      newEmi,
      monthlyDelta,
      totalNewInterest,
      interestDelta,
    };
  }, [activeSimLoan, simRate, simTenure]);

  const totalDebt = state.loans.reduce(
    (s, l) => s + Number(l.remainingBalance || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Loans & Interest Tracker
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Total outstanding principal:{' '}
            <span className="font-mono-num font-bold text-slate-900 dark:text-slate-100">
              {formatINR(totalDebt)}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onAddLoan}
          className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap self-start sm:self-auto"
          style={{ backgroundColor: 'var(--pro-accent)' }}
        >
          <Plus className="w-4 h-4" />
          <span>Add Loan</span>
        </button>
      </div>

      {state.loans.length === 0 ? (
        <div className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No active loans recorded.
          </p>
          <button
            type="button"
            onClick={onAddLoan}
            className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--pro-accent)' }}
          >
            Add First Loan
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {state.loans.map((loan) => {
            const paidPct =
              loan.principal > 0
                ? Math.min(
                    100,
                    Math.max(
                      0,
                      Math.round(
                        ((loan.principal - loan.remainingBalance) /
                          loan.principal) *
                          100
                      )
                    )
                  )
                : 0;
            return (
              <div
                key={loan.id}
                className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#182032] text-amber-500 flex items-center justify-center shrink-0">
                      <Landmark className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {loan.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                        {loan.interestRate}% p.a. · {loan.tenureMonths}m tenure
                        {loan.lender ? ` · ${loan.lender}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditLoan(loan)}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      title="Edit loan"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteLoan(loan.id)}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500"
                      title="Delete loan"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 py-3 px-3 rounded-xl bg-slate-50 dark:bg-[#0A0D14] text-center">
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Principal
                    </p>
                    <p className="font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100">
                      {formatINR(loan.principal)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Remaining
                    </p>
                    <p className="font-mono-num text-sm font-bold text-rose-600 dark:text-rose-400">
                      {formatINR(loan.remainingBalance)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Monthly EMI
                    </p>
                    <p className="font-mono-num text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      {formatINR(loan.emiAmount)}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-500 dark:text-slate-400">
                      Repayment Progress
                    </span>
                    <span className="font-mono-num font-bold text-slate-900 dark:text-slate-100">
                      {paidPct}% paid
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${paidPct}%`,
                        backgroundColor: 'var(--pro-accent)',
                      }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRecordEMI(loan)}
                  className="w-full min-h-[42px] rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#182032] text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#222D45] flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Record Monthly EMI Payment ({formatINR(loan.emiAmount)})</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Interest Rate Simulator */}
      {activeSimLoan && simResults && (
        <div className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5">
          <div className="flex items-center gap-2.5">
            <Calculator className="w-5 h-5 text-emerald-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Interest Rate & EMI Simulator
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Test how repo rate hikes or refinancing impact your monthly EMI
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Select Loan
              </label>
              <select
                value={activeSimLoan.id}
                onChange={(e) => handleSelectSimLoan(e.target.value)}
                className="w-full min-h-[42px] text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
              >
                {state.loans.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.interestRate}%)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-slate-600 dark:text-slate-300">
                  Simulated Rate (% p.a.)
                </span>
                <span className="font-mono-num text-emerald-600 dark:text-emerald-400">
                  {simRate.toFixed(2)}%
                </span>
              </div>
              <input
                type="range"
                min="4"
                max="18"
                step="0.25"
                value={simRate}
                onChange={(e) => setSimRate(Number(e.target.value))}
                className="w-full accent-emerald-500 mt-2"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-slate-600 dark:text-slate-300">
                  Remaining Months
                </span>
                <span className="font-mono-num text-slate-900 dark:text-slate-100">
                  {simTenure} mo
                </span>
              </div>
              <input
                type="range"
                min="6"
                max="300"
                step="6"
                value={simTenure}
                onChange={(e) => setSimTenure(Number(e.target.value))}
                className="w-full accent-emerald-500 mt-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800/80">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0A0D14]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Simulated Monthly EMI
              </p>
              <p className="font-mono-num text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {formatINR(simResults.newEmi)}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0A0D14]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monthly EMI Difference
              </p>
              <p
                className={`font-mono-num text-xl font-bold mt-0.5 ${
                  simResults.monthlyDelta > 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {simResults.monthlyDelta > 0 ? '+' : ''}
                {formatINR(simResults.monthlyDelta)}/mo
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0A0D14]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Total Interest Impact
              </p>
              <p
                className={`font-mono-num text-xl font-bold mt-0.5 ${
                  simResults.interestDelta > 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {simResults.interestDelta > 0 ? '+' : ''}
                {formatINR(simResults.interestDelta)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
