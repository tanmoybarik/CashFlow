import React, { useEffect, useState } from 'react';
import { AlertTriangle, Moon, RotateCcw, Sun, X } from 'lucide-react';
import {
  Account,
  AppState,
  CreditCard,
  Loan,
  ProAccent,
  TRANSACTION_CATEGORIES,
  ThemeMode,
  Transaction,
  TransactionType,
} from '../types/finance';
import {
  calculateEMI,
  formatDateISO,
  formatINR,
  getCardMetrics,
} from '../utils/finance';

interface ModalShellProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({
  open,
  title,
  onClose,
  children,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-md bg-white dark:bg-[#111622] border-t sm:border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-2.5 sm:hidden" />
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

/* 1. Transaction Modal */
interface TxModalProps {
  open: boolean;
  state: AppState;
  editingTx: Transaction | null;
  defaultAccountId?: string;
  onClose: () => void;
  onSave: (tx: Omit<Transaction, 'id'>, editId?: string) => void;
}

export const TransactionModal: React.FC<TxModalProps> = ({
  open,
  state,
  editingTx,
  defaultAccountId,
  onClose,
  onSave,
}) => {
  const [date, setDate] = useState(formatDateISO(new Date()));
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>('Groceries');
  const [accountId, setAccountId] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingTx) {
      setDate(editingTx.date);
      setType(editingTx.type);
      setAmount(String(editingTx.amount));
      setCategory(editingTx.category);
      setAccountId(editingTx.accountId);
      setNote(editingTx.note || '');
    } else {
      setDate(formatDateISO(new Date()));
      setType('expense');
      setAmount('');
      setCategory('Groceries');
      setAccountId(
        defaultAccountId ||
          state.accounts[0]?.id ||
          state.creditCards[0]?.id ||
          ''
      );
      setNote('');
    }
  }, [open, editingTx, defaultAccountId, state.accounts, state.creditCards]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num <= 0 || !accountId) return;
    onSave(
      { date, type, amount: num, category, accountId, note: note.trim() },
      editingTx?.id
    );
    onClose();
  };

  return (
    <ModalShell
      open={open}
      title={editingTx ? 'Edit Entry' : 'Add Daily Entry'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Date
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[42px] text-xs font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as TransactionType)}
              className="w-full min-h-[42px] text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
              <option value="savings">Saving</option>
              <option value="reward">Reward / Cashback</option>
              <option value="cc_payment">CC Bill Payment</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Amount (₹)
            </label>
            <input
              type="number"
              required
              min="1"
              step="any"
              placeholder="500"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full min-h-[42px] text-sm font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full min-h-[42px] text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
            >
              {TRANSACTION_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Payment Method (Bank Account / Credit Card)
          </label>
          <select
            required
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="w-full min-h-[42px] text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
          >
            <optgroup label="Bank Accounts & Cash">
              {state.accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.type})
                </option>
              ))}
            </optgroup>
            {state.creditCards.length > 0 && (
              <optgroup label="Credit Cards">
                {state.creditCards.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Credit Card)
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Note / Merchant
          </label>
          <input
            type="text"
            placeholder="e.g., Weekly groceries or electricity bill"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full min-h-[42px] text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
          />
        </div>

        <button
          type="submit"
          className="w-full min-h-[44px] rounded-xl text-sm font-semibold text-white"
          style={{ backgroundColor: 'var(--pro-accent)' }}
        >
          {editingTx ? 'Update Entry' : 'Save Entry'}
        </button>
      </form>
    </ModalShell>
  );
};

/* 2. Account Modal */
interface AccountModalProps {
  open: boolean;
  editingAccount: Account | null;
  onClose: () => void;
  onSave: (acc: Omit<Account, 'id'>, editId?: string) => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  open,
  editingAccount,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<Account['type']>('Savings');
  const [initialBalance, setInitialBalance] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingAccount) {
      setName(editingAccount.name);
      setType(editingAccount.type);
      setInitialBalance(String(editingAccount.initialBalance));
    } else {
      setName('');
      setType('Savings');
      setInitialBalance('0');
    }
  }, [open, editingAccount]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(
      {
        name: name.trim(),
        type,
        initialBalance: Number(initialBalance) || 0,
      },
      editingAccount?.id
    );
    onClose();
  };

  return (
    <ModalShell
      open={open}
      title={editingAccount ? 'Edit Account' : 'Add Bank Account'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Account Name
          </label>
          <input
            type="text"
            required
            placeholder="e.g., ICICI Savings, Cash Wallet"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full min-h-[42px] text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as Account['type'])}
              className="w-full min-h-[42px] text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
            >
              <option value="Savings">Savings</option>
              <option value="Checking">Checking</option>
              <option value="Cash">Cash</option>
              <option value="Investment">Investment</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Opening Balance (₹)
            </label>
            <input
              type="number"
              required
              step="any"
              value={initialBalance}
              onChange={(e) => setInitialBalance(e.target.value)}
              className="w-full min-h-[42px] text-xs font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full min-h-[44px] rounded-xl text-sm font-semibold text-white"
          style={{ backgroundColor: 'var(--pro-accent)' }}
        >
          {editingAccount ? 'Update Account' : 'Save Account'}
        </button>
      </form>
    </ModalShell>
  );
};

/* 3. Transfer Modal */
interface TransferModalProps {
  open: boolean;
  accounts: Account[];
  onClose: () => void;
  onTransfer: (fromId: string, toId: string, amount: number) => void;
}

export const TransferModal: React.FC<TransferModalProps> = ({
  open,
  accounts,
  onClose,
  onTransfer,
}) => {
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [amount, setAmount] = useState('');

  useEffect(() => {
    if (!open) return;
    setFromId(accounts[0]?.id || '');
    setToId(accounts[1]?.id || accounts[0]?.id || '');
    setAmount('');
  }, [open, accounts]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!fromId || !toId || fromId === toId || num <= 0) return;
    onTransfer(fromId, toId, num);
    onClose();
  };

  return (
    <ModalShell open={open} title="Transfer Funds" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            From Account
          </label>
          <select
            value={fromId}
            onChange={(e) => setFromId(e.target.value)}
            className="w-full min-h-[42px] text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            To Account
          </label>
          <select
            value={toId}
            onChange={(e) => setToId(e.target.value)}
            className="w-full min-h-[42px] text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Amount (₹)
          </label>
          <input
            type="number"
            required
            min="1"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full min-h-[42px] text-sm font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
          />
        </div>
        <button
          type="submit"
          disabled={fromId === toId}
          className="w-full min-h-[44px] rounded-xl text-sm font-semibold text-white disabled:opacity-50"
          style={{ backgroundColor: 'var(--pro-accent)' }}
        >
          Confirm Transfer
        </button>
      </form>
    </ModalShell>
  );
};

/* 4. Credit Card Modal */
interface CreditCardModalProps {
  open: boolean;
  editingCard: CreditCard | null;
  onClose: () => void;
  onSave: (card: Omit<CreditCard, 'id'>, editId?: string) => void;
}

export const CreditCardModal: React.FC<CreditCardModalProps> = ({
  open,
  editingCard,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [limit, setLimit] = useState('100000');
  const [statementDay, setStatementDay] = useState('15');
  const [dueOffset, setDueOffset] = useState('20');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingCard) {
      setName(editingCard.name);
      setLimit(String(editingCard.limit));
      setStatementDay(String(editingCard.statementDay));
      setDueOffset(String(editingCard.dueOffset));
      setNotes(editingCard.notes || '');
    } else {
      setName('');
      setLimit('100000');
      setStatementDay('15');
      setDueOffset('20');
      setNotes('');
    }
  }, [open, editingCard]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(
      {
        name: name.trim(),
        limit: Number(limit) || 0,
        statementDay: Math.min(Math.max(Number(statementDay) || 15, 1), 28),
        dueOffset: Math.min(Math.max(Number(dueOffset) || 20, 1), 45),
        notes: notes.trim(),
      },
      editingCard?.id
    );
    onClose();
  };

  return (
    <ModalShell
      open={open}
      title={editingCard ? 'Edit Credit Card' : 'Add New Credit Card'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Card Name
          </label>
          <input
            type="text"
            required
            placeholder="e.g., HDFC Regalia, SBI SimplyCLICK"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full min-h-[42px] text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Credit Limit (₹)
            </label>
            <input
              type="number"
              required
              min="1000"
              step="any"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              className="w-full min-h-[42px] text-xs font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Statement Day (1–28)
            </label>
            <input
              type="number"
              required
              min="1"
              max="28"
              value={statementDay}
              onChange={(e) => setStatementDay(e.target.value)}
              className="w-full min-h-[42px] text-xs font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Due Offset (Days)
            </label>
            <input
              type="number"
              min="10"
              max="35"
              value={dueOffset}
              onChange={(e) => setDueOffset(e.target.value)}
              className="w-full min-h-[42px] text-xs font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Reward Notes
            </label>
            <input
              type="text"
              placeholder="e.g., 2% cashback"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full min-h-[42px] text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full min-h-[44px] rounded-xl text-sm font-semibold text-white"
          style={{ backgroundColor: 'var(--pro-accent)' }}
        >
          {editingCard ? 'Update Credit Card' : 'Save Credit Card'}
        </button>
      </form>
    </ModalShell>
  );
};

/* 5. Pay Credit Card Bill Modal */
interface PayBillModalProps {
  open: boolean;
  card: CreditCard | null;
  state: AppState;
  onClose: () => void;
  onPay: (ccId: string, fromAccountId: string, amount: number) => void;
}

export const PayBillModal: React.FC<PayBillModalProps> = ({
  open,
  card,
  state,
  onClose,
  onPay,
}) => {
  const [fromAccId, setFromAccId] = useState('');
  const [amount, setAmount] = useState('');

  const metrics = card ? getCardMetrics(card, state.transactions) : null;

  useEffect(() => {
    if (!open || !card || !metrics) return;
    setFromAccId(state.accounts[0]?.id || '');
    setAmount(metrics.outstanding > 0 ? String(metrics.outstanding) : '');
  }, [open, card?.id]);

  if (!card || !metrics) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!fromAccId || num <= 0) return;
    onPay(card.id, fromAccId, num);
    onClose();
  };

  return (
    <ModalShell open={open} title={`Pay ${card.name} Bill`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0A0D14] flex items-center justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Total Outstanding
          </span>
          <span className="font-mono-num text-base font-bold text-rose-600 dark:text-rose-400">
            {formatINR(metrics.outstanding)}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setAmount(String(metrics.outstanding))}
            className="min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#182032]"
          >
            Full Due
          </button>
          <button
            type="button"
            onClick={() =>
              setAmount(
                String(
                  metrics.minDue > 0
                    ? metrics.minDue
                    : Math.round(metrics.outstanding * 0.05)
                )
              )
            }
            className="min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#182032]"
          >
            Min Due (5%)
          </button>
          <button
            type="button"
            onClick={() => setAmount('')}
            className="min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#182032]"
          >
            Custom
          </button>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Pay From Account
          </label>
          <select
            required
            value={fromAccId}
            onChange={(e) => setFromAccId(e.target.value)}
            className="w-full min-h-[42px] text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
          >
            {state.accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.type})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Payment Amount (₹)
          </label>
          <input
            type="number"
            required
            min="1"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full min-h-[42px] text-sm font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
          />
        </div>

        <button
          type="submit"
          className="w-full min-h-[44px] rounded-xl text-sm font-semibold text-white"
          style={{ backgroundColor: 'var(--pro-accent)' }}
        >
          Confirm Bill Payment
        </button>
      </form>
    </ModalShell>
  );
};

/* 6. Loan Modal */
interface LoanModalProps {
  open: boolean;
  editingLoan: Loan | null;
  onClose: () => void;
  onSave: (loan: Omit<Loan, 'id'>, editId?: string) => void;
}

export const LoanModal: React.FC<LoanModalProps> = ({
  open,
  editingLoan,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [lender, setLender] = useState('');
  const [principal, setPrincipal] = useState('500000');
  const [remainingBalance, setRemainingBalance] = useState('450000');
  const [interestRate, setInterestRate] = useState('9.0');
  const [tenureMonths, setTenureMonths] = useState('60');

  useEffect(() => {
    if (!open) return;
    if (editingLoan) {
      setName(editingLoan.name);
      setLender(editingLoan.lender || '');
      setPrincipal(String(editingLoan.principal));
      setRemainingBalance(String(editingLoan.remainingBalance));
      setInterestRate(String(editingLoan.interestRate));
      setTenureMonths(String(editingLoan.tenureMonths));
    } else {
      setName('');
      setLender('');
      setPrincipal('500000');
      setRemainingBalance('500000');
      setInterestRate('9.0');
      setTenureMonths('60');
    }
  }, [open, editingLoan]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = Number(principal) || 0;
    const rem = Number(remainingBalance) || 0;
    const rate = Number(interestRate) || 0;
    const tenure = Math.max(1, Number(tenureMonths) || 12);
    const emiAmount = calculateEMI(p, rate, tenure);
    onSave(
      {
        name: name.trim(),
        lender: lender.trim(),
        principal: p,
        remainingBalance: rem,
        interestRate: rate,
        tenureMonths: tenure,
        emiAmount,
      },
      editingLoan?.id
    );
    onClose();
  };

  return (
    <ModalShell
      open={open}
      title={editingLoan ? 'Edit Loan' : 'Add Loan'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Loan Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Home Loan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[42px] text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Lender
            </label>
            <input
              type="text"
              placeholder="e.g., SBI / HDFC"
              value={lender}
              onChange={(e) => setLender(e.target.value)}
              className="w-full min-h-[42px] text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Principal (₹)
            </label>
            <input
              type="number"
              required
              min="1000"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              className="w-full min-h-[42px] text-xs font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Remaining Balance (₹)
            </label>
            <input
              type="number"
              required
              min="0"
              value={remainingBalance}
              onChange={(e) => setRemainingBalance(e.target.value)}
              className="w-full min-h-[42px] text-xs font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Interest Rate (% p.a.)
            </label>
            <input
              type="number"
              required
              step="0.05"
              min="0.1"
              value={interestRate}
              onChange={(e) => setInterestRate(e.target.value)}
              className="w-full min-h-[42px] text-xs font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Tenure (Months)
            </label>
            <input
              type="number"
              required
              min="1"
              value={tenureMonths}
              onChange={(e) => setTenureMonths(e.target.value)}
              className="w-full min-h-[42px] text-xs font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full min-h-[44px] rounded-xl text-sm font-semibold text-white"
          style={{ backgroundColor: 'var(--pro-accent)' }}
        >
          {editingLoan ? 'Update Loan' : 'Save Loan'}
        </button>
      </form>
    </ModalShell>
  );
};

/* 7. Pro Theme & Settings Modal */
interface SettingsModalProps {
  open: boolean;
  themeMode: ThemeMode;
  proAccent: ProAccent;
  onThemeModeChange: (m: ThemeMode) => void;
  onProAccentChange: (a: ProAccent) => void;
  onRequestReset: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  themeMode,
  proAccent,
  onThemeModeChange,
  onProAccentChange,
  onRequestReset,
  onClose,
}) => {
  return (
    <ModalShell open={open} title="Pro Theme & Settings" onClose={onClose}>
      <div className="space-y-5">
        <div>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            Appearance Mode
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onThemeModeChange('dark')}
              className={`min-h-[46px] rounded-xl border px-3 py-2 flex items-center justify-center gap-2 text-xs font-semibold transition-colors ${
                themeMode === 'dark'
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Moon className="w-4 h-4" />
              <span>Pro Obsidian (Dark)</span>
            </button>
            <button
              type="button"
              onClick={() => onThemeModeChange('light')}
              className={`min-h-[46px] rounded-xl border px-3 py-2 flex items-center justify-center gap-2 text-xs font-semibold transition-colors ${
                themeMode === 'light'
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Sun className="w-4 h-4" />
              <span>Crisp Daylight (Light)</span>
            </button>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            Pro Accent Palette
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['emerald', 'Emerald Vault', '#10B981'],
                ['sapphire', 'Royal Sapphire', '#3B82F6'],
                ['amber', 'Amber Gold', '#F59E0B'],
              ] as const
            ).map(([id, label, color]) => (
              <button
                key={id}
                type="button"
                onClick={() => onProAccentChange(id)}
                className={`min-h-[44px] rounded-xl border px-2.5 py-2 flex items-center justify-center gap-2 text-xs font-semibold transition-colors ${
                  proAccent === id
                    ? 'border-slate-900 dark:border-white bg-slate-100 dark:bg-[#1B2335] text-slate-900 dark:text-white'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="truncate">{label.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestReset();
            }}
            className="w-full min-h-[44px] rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center justify-center gap-2 hover:bg-rose-100 dark:hover:bg-rose-950/40"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Ledger to Sample Data</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

/* 8. Reset Confirmation Modal */
interface ResetConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  open,
  onClose,
  onConfirm,
}) => {
  return (
    <ModalShell open={open} title="Reset All Data?" onClose={onClose}>
      <div className="text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This will clear your custom entries and restore the default sample
          daily and yearly financial data.
        </p>
        <div className="grid grid-cols-2 gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="min-h-[44px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
          >
            Yes, Reset
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
