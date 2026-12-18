import React, { useEffect, useState } from 'react';
import {
  CreditCard as CardIcon,
  Landmark,
  LayoutDashboard,
  ListChecks,
  MessageSquare,
  Moon,
  Plus,
  SlidersHorizontal,
  Sun,
  Wallet,
} from 'lucide-react';
import {
  Account,
  AppState,
  CreditCard,
  DashboardPeriod,
  Loan,
  ProAccent,
  TabId,
  ThemeMode,
  Transaction,
} from './types/finance';
import {
  THEME_ACCENT_KEY,
  THEME_MODE_KEY,
  formatDateISO,
  formatINR,
  getDefaultState,
  loadState,
  processSmartChatInput,
  saveState,
} from './utils/finance';
import { DashboardView } from './components/DashboardView';
import { LedgerView } from './components/LedgerView';
import { AccountsView } from './components/AccountsView';
import { CreditCardsView } from './components/CreditCardsView';
import { LoansView } from './components/LoansView';
import { ChatView } from './components/ChatView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAComponents';
import {
  AccountModal,
  CreditCardModal,
  LoanModal,
  PayBillModal,
  ResetConfirmModal,
  SettingsModal,
  TransactionModal,
  TransferModal,
} from './components/Modals';

const NAV_ITEMS: { id: TabId; label: string; shortLabel: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'ledger', label: 'Daily & Yearly Ledger', shortLabel: 'Ledger', icon: ListChecks },
  { id: 'accounts', label: 'Bank Accounts', shortLabel: 'Banks', icon: Wallet },
  { id: 'creditcards', label: 'Credit Cards', shortLabel: 'Cards', icon: CardIcon },
  { id: 'loans', label: 'Loans & Interest', shortLabel: 'Loans', icon: Landmark },
  { id: 'chat', label: 'Smart Voice Chat', shortLabel: 'Chat', icon: MessageSquare },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');

  // Pro Theme state (defaults to Pro Obsidian Dark)
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_MODE_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [proAccent, setProAccent] = useState<ProAccent>(() => {
    try {
      const saved = localStorage.getItem(THEME_ACCENT_KEY);
      if (saved === 'sapphire' || saved === 'amber') return saved;
      return 'emerald';
    } catch {
      return 'emerald';
    }
  });

  // Dashboard Period Filters
  const todayISO = formatDateISO(new Date());
  const [period, setPeriod] = useState<DashboardPeriod>('yearly');
  const [selectedDate, setSelectedDate] = useState<string>(todayISO);
  const [selectedMonth, setSelectedMonth] = useState<string>(
    todayISO.slice(0, 7)
  );
  const [selectedYear, setSelectedYear] = useState<number>(
    new Date().getFullYear()
  );

  // Modals State
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [defaultTxAccId, setDefaultTxAccId] = useState<string | undefined>();

  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [transferModalOpen, setTransferModalOpen] = useState(false);

  const [ccModalOpen, setCcModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<CreditCard | null>(null);
  const [payBillCardId, setPayBillCardId] = useState<string | null>(null);

  const [loanModalOpen, setLoanModalOpen] = useState(false);
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);

  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Persist AppState
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Apply Pro Theme Mode & Accent to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_MODE_KEY, themeMode);
    } catch {
      // ignore
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        themeMode === 'dark' ? '#0A0D14' : '#F8FAFC'
      );
    }
  }, [themeMode]);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', proAccent);
    try {
      localStorage.setItem(THEME_ACCENT_KEY, proAccent);
    } catch {
      // ignore
    }
  }, [proAccent]);

  // Handlers
  const handleSaveTx = (data: Omit<Transaction, 'id'>, editId?: string) => {
    if (editId) {
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((t) =>
          t.id === editId ? { ...data, id: editId } : t
        ),
      }));
      notify('Transaction updated.');
    } else {
      const newTx: Transaction = { id: `tx_${Date.now()}`, ...data };
      setState((prev) => ({
        ...prev,
        transactions: [newTx, ...prev.transactions],
      }));
      notify('Entry saved to ledger.');
    }
  };

  const handleDeleteTx = (id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
    notify('Entry removed.');
  };

  const handleSaveAccount = (data: Omit<Account, 'id'>, editId?: string) => {
    if (editId) {
      setState((prev) => ({
        ...prev,
        accounts: prev.accounts.map((a) =>
          a.id === editId ? { ...a, ...data } : a
        ),
      }));
      notify('Account updated.');
    } else {
      const newAcc: Account = { id: `acc_${Date.now()}`, ...data };
      setState((prev) => ({ ...prev, accounts: [...prev.accounts, newAcc] }));
      notify(`Added account "${newAcc.name}".`);
    }
  };

  const handleDeleteAccount = (id: string) => {
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.filter((a) => a.id !== id),
    }));
    notify('Account removed.');
  };

  const handleTransfer = (fromId: string, toId: string, amount: number) => {
    const fromAcc = state.accounts.find((a) => a.id === fromId);
    const toAcc = state.accounts.find((a) => a.id === toId);
    if (!fromAcc || !toAcc) return;
    const now = Date.now();
    const outTx: Transaction = {
      id: `tx_${now}_out`,
      date: todayISO,
      type: 'expense',
      amount,
      category: 'Other',
      accountId: fromId,
      note: `Transfer to ${toAcc.name}`,
    };
    const inTx: Transaction = {
      id: `tx_${now}_in`,
      date: todayISO,
      type: 'income',
      amount,
      category: 'Other',
      accountId: toId,
      note: `Transfer from ${fromAcc.name}`,
    };
    setState((prev) => ({
      ...prev,
      transactions: [outTx, inTx, ...prev.transactions],
    }));
    notify(`Transferred ${formatINR(amount)} to ${toAcc.name}.`);
  };

  const handleSaveCard = (data: Omit<CreditCard, 'id'>, editId?: string) => {
    if (editId) {
      setState((prev) => ({
        ...prev,
        creditCards: prev.creditCards.map((c) =>
          c.id === editId ? { ...c, ...data } : c
        ),
      }));
      notify(`Credit card "${data.name}" updated.`);
    } else {
      const newCC: CreditCard = { id: `cc_${Date.now()}`, ...data };
      setState((prev) => ({
        ...prev,
        creditCards: [...prev.creditCards, newCC],
      }));
      notify(`Added card "${newCC.name}".`);
    }
  };

  const handleDeleteCard = (id: string) => {
    setState((prev) => ({
      ...prev,
      creditCards: prev.creditCards.filter((c) => c.id !== id),
    }));
    notify('Credit card removed.');
  };

  const handlePayCCBill = (ccId: string, fromAccId: string, amount: number) => {
    const cc = state.creditCards.find((c) => c.id === ccId);
    const bank = state.accounts.find((a) => a.id === fromAccId);
    if (!cc || !bank) return;
    const now = Date.now();
    const bankTx: Transaction = {
      id: `tx_${now}_bank`,
      date: todayISO,
      type: 'expense',
      amount,
      category: 'Credit Card Bill',
      accountId: bank.id,
      note: `Bill payment for ${cc.name}`,
    };
    const ccTx: Transaction = {
      id: `tx_${now}_cc`,
      date: todayISO,
      type: 'cc_payment',
      amount,
      category: 'Credit Card Bill',
      accountId: cc.id,
      note: `Paid via ${bank.name}`,
    };

    setState((prev) => ({
      ...prev,
      transactions: [bankTx, ccTx, ...prev.transactions],
      creditCards: prev.creditCards.map((c) =>
        c.id === cc.id
          ? { ...c, lastPaidDate: todayISO, lastPaidAmount: amount }
          : c
      ),
    }));
    notify(`Paid ${formatINR(amount)} toward ${cc.name}.`);
  };

  const handleSaveLoan = (data: Omit<Loan, 'id'>, editId?: string) => {
    if (editId) {
      setState((prev) => ({
        ...prev,
        loans: prev.loans.map((l) => (l.id === editId ? { ...l, ...data } : l)),
      }));
      notify('Loan updated.');
    } else {
      const newLoan: Loan = { id: `loan_${Date.now()}`, ...data };
      setState((prev) => ({ ...prev, loans: [...prev.loans, newLoan] }));
      notify(`Added loan "${newLoan.name}".`);
    }
  };

  const handleDeleteLoan = (id: string) => {
    setState((prev) => ({
      ...prev,
      loans: prev.loans.filter((l) => l.id !== id),
    }));
    notify('Loan removed.');
  };

  const handleRecordEMI = (loan: Loan) => {
    const primaryAcc = state.accounts[0];
    const emiTx: Transaction | null = primaryAcc
      ? {
          id: `tx_${Date.now()}_emi`,
          date: todayISO,
          type: 'expense',
          amount: loan.emiAmount,
          category: 'Loan EMI',
          accountId: primaryAcc.id,
          note: `EMI payment for ${loan.name}`,
        }
      : null;
    setState((prev) => ({
      ...prev,
      loans: prev.loans.map((l) =>
        l.id === loan.id
          ? {
              ...l,
              remainingBalance: Math.max(0, l.remainingBalance - l.emiAmount),
            }
          : l
      ),
      transactions: emiTx ? [emiTx, ...prev.transactions] : prev.transactions,
    }));
    notify(`Recorded EMI of ${formatINR(loan.emiAmount)} for ${loan.name}.`);
  };

  const handleSendChat = (text: string): string => {
    const userMsg = {
      id: `msg_${Date.now()}_u`,
      sender: 'user' as const,
      text,
      timestamp: new Date().toISOString(),
    };
    const { reply, updatedState } = processSmartChatInput(text, state);
    const botMsg = {
      id: `msg_${Date.now()}_a`,
      sender: 'assistant' as const,
      text: reply,
      timestamp: new Date().toISOString(),
    };
    const baseState = updatedState || state;
    setState({
      ...baseState,
      chatHistory: [...baseState.chatHistory, userMsg, botMsg],
    });
    return reply;
  };

  const handleClearChat = () => {
    setState((prev) => ({
      ...prev,
      chatHistory: getDefaultState().chatHistory,
    }));
    notify('Chat cleared.');
  };

  const handleResetData = () => {
    const fresh = getDefaultState();
    setState(fresh);
    notify('Restored default sample financial ledger.');
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab);
  const payBillCard =
    state.creditCards.find((c) => c.id === payBillCardId) || null;

  // 5 key destinations for Android bottom tab bar
  const mobileBottomNav = NAV_ITEMS.filter((item) => item.id !== 'accounts');

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 flex flex-col md:flex-row">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131E] no-print">
        <div className="px-5 h-16 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
            RupeeFlow Pro
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-slate-100 dark:bg-[#182032] text-slate-900 dark:text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#141B29] hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-emerald-500' : ''
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          <PWAInstallButton />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setThemeMode((m) => (m === 'dark' ? 'light' : 'dark'))
              }
              className="flex-1 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#141B29] px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5"
            >
              {themeMode === 'dark' ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
              <span>{themeMode === 'dark' ? 'Light' : 'Pro Dark'}</span>
            </button>
            <button
              type="button"
              onClick={() => setSettingsModalOpen(true)}
              className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#141B29] text-slate-700 dark:text-slate-200 flex items-center justify-center"
              title="Pro Theme & Settings"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        {/* Top Header Bar (Sticky compact on mobile, clean 3-zone on desktop) */}
        <header className="sticky top-0 z-30 h-14 md:h-16 px-4 md:px-8 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0E131E]/90 backdrop-blur-md flex items-center justify-between gap-4 no-print pt-safe">
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="font-display text-base md:text-lg font-bold text-slate-900 dark:text-white truncate">
              {currentNav?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="md:hidden flex items-center gap-1.5">
              <PWAInstallButton compact />
              <button
                type="button"
                onClick={() => setActiveTab('accounts')}
                className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center border transition-colors ${
                  activeTab === 'accounts'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
                title="Bank Accounts"
              >
                <Wallet className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSettingsModalOpen(true)}
                className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center"
                title="Pro Theme & Settings"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingTx(null);
                setDefaultTxAccId(undefined);
                setTxModalOpen(true);
              }}
              className="hidden md:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--pro-accent)' }}
            >
              <Plus className="w-4 h-4" />
              <span>Quick Expense</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Canvas */}
        <main className="flex-1 px-4 md:px-8 py-5 pb-24 md:pb-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              state={state}
              period={period}
              onPeriodChange={setPeriod}
              selectedDate={selectedDate}
              onDateChange={setSelectedDate}
              selectedMonth={selectedMonth}
              onMonthChange={setSelectedMonth}
              selectedYear={selectedYear}
              onYearChange={setSelectedYear}
              onNavigate={setActiveTab}
              onOpenAddTx={() => {
                setEditingTx(null);
                setDefaultTxAccId(undefined);
                setTxModalOpen(true);
              }}
            />
          )}

          {activeTab === 'ledger' && (
            <LedgerView
              state={state}
              onAddTx={() => {
                setEditingTx(null);
                setDefaultTxAccId(undefined);
                setTxModalOpen(true);
              }}
              onEditTx={(tx) => {
                setEditingTx(tx);
                setTxModalOpen(true);
              }}
              onDeleteTx={handleDeleteTx}
              onNotify={notify}
            />
          )}

          {activeTab === 'accounts' && (
            <AccountsView
              state={state}
              onAddAccount={() => {
                setEditingAccount(null);
                setAccountModalOpen(true);
              }}
              onEditAccount={(acc) => {
                setEditingAccount(acc);
                setAccountModalOpen(true);
              }}
              onDeleteAccount={handleDeleteAccount}
              onOpenTransfer={() => setTransferModalOpen(true)}
            />
          )}

          {activeTab === 'creditcards' && (
            <CreditCardsView
              state={state}
              onAddCard={() => {
                setEditingCard(null);
                setCcModalOpen(true);
              }}
              onEditCard={(cc) => {
                setEditingCard(cc);
                setCcModalOpen(true);
              }}
              onDeleteCard={handleDeleteCard}
              onAddCardExpense={(ccId) => {
                setEditingTx(null);
                setDefaultTxAccId(ccId);
                setTxModalOpen(true);
              }}
              onPayBill={(ccId) => setPayBillCardId(ccId)}
            />
          )}

          {activeTab === 'loans' && (
            <LoansView
              state={state}
              onAddLoan={() => {
                setEditingLoan(null);
                setLoanModalOpen(true);
              }}
              onEditLoan={(loan) => {
                setEditingLoan(loan);
                setLoanModalOpen(true);
              }}
              onDeleteLoan={handleDeleteLoan}
              onRecordEMI={handleRecordEMI}
            />
          )}

          {activeTab === 'chat' && (
            <ChatView
              messages={state.chatHistory}
              onSendMessage={handleSendChat}
              onClearChat={handleClearChat}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      {/* Android Mobile Floating Quick-Add Action Button */}
      {activeTab !== 'chat' && (
        <button
          type="button"
          onClick={() => {
            setEditingTx(null);
            setDefaultTxAccId(undefined);
            setTxModalOpen(true);
          }}
          className="md:hidden fixed right-4 bottom-20 z-30 w-13 h-13 rounded-2xl text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform no-print"
          style={{ backgroundColor: 'var(--pro-accent)' }}
          aria-label="Add Expense"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {/* Android Bottom Tab Navigation (Mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0E131E]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe no-print">
        <div className="grid grid-cols-5 h-16">
          {mobileBottomNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors ${
                  isActive
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold tracking-tight">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed top-16 right-4 z-50 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-2.5 text-xs font-semibold shadow-xl max-w-xs">
          {toast}
        </div>
      )}

      <OfflineIndicator />

      {/* Modals */}
      <TransactionModal
        open={txModalOpen}
        state={state}
        editingTx={editingTx}
        defaultAccountId={defaultTxAccId}
        onClose={() => setTxModalOpen(false)}
        onSave={handleSaveTx}
      />
      <AccountModal
        open={accountModalOpen}
        editingAccount={editingAccount}
        onClose={() => setAccountModalOpen(false)}
        onSave={handleSaveAccount}
      />
      <TransferModal
        open={transferModalOpen}
        accounts={state.accounts}
        onClose={() => setTransferModalOpen(false)}
        onTransfer={handleTransfer}
      />
      <CreditCardModal
        open={ccModalOpen}
        editingCard={editingCard}
        onClose={() => setCcModalOpen(false)}
        onSave={handleSaveCard}
      />
      <PayBillModal
        open={!!payBillCard}
        card={payBillCard}
        state={state}
        onClose={() => setPayBillCardId(null)}
        onPay={handlePayCCBill}
      />
      <LoanModal
        open={loanModalOpen}
        editingLoan={editingLoan}
        onClose={() => setLoanModalOpen(false)}
        onSave={handleSaveLoan}
      />
      <SettingsModal
        open={settingsModalOpen}
        themeMode={themeMode}
        proAccent={proAccent}
        onThemeModeChange={setThemeMode}
        onProAccentChange={setProAccent}
        onRequestReset={() => setResetModalOpen(true)}
        onClose={() => setSettingsModalOpen(false)}
      />
      <ResetConfirmModal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        onConfirm={handleResetData}
      />
    </div>
  );
}
