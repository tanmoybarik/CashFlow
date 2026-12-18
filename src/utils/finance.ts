import {
  Account,
  AppState,
  CardMetrics,
  CreditCard,
  DashboardPeriod,
  Transaction,
} from '../types/finance';

export const STORAGE_KEY = 'rupeeflow_pro_state_v1';
export const THEME_MODE_KEY = 'rupeeflow_pro_theme_mode';
export const THEME_ACCENT_KEY = 'rupeeflow_pro_theme_accent';

export const PRO_TIPS = [
  'Keep credit card utilization below 30% before your statement date to boost your credit score.',
  'Automate a 20% savings transfer on salary day so daily expenses adapt around your goals.',
  'Even a 0.5% extra EMI prepayment per year can trim months off a long-term home or car loan.',
  'Review yearly category totals quarterly to catch silent subscription and dining creep early.',
];

export function formatINR(value: number): string {
  const num = Number.isFinite(value) ? Math.round(value) : 0;
  const sign = num < 0 ? '-' : '';
  return `${sign}₹${Math.abs(num).toLocaleString('en-IN')}`;
}

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysISO(base: Date, offsetDays: number): string {
  const d = new Date(base);
  d.setDate(d.getDate() + offsetDays);
  return formatDateISO(d);
}

export function getDefaultState(): AppState {
  const today = new Date();
  const y = today.getFullYear();
  const m = today.getMonth();

  const dStr = (monthOffset: number, day: number) => {
    const dt = new Date(y, m + monthOffset, Math.min(day, 28));
    return formatDateISO(dt);
  };

  return {
    accounts: [
      { id: 'acc_hdfc', name: 'HDFC Salary Savings', type: 'Savings', initialBalance: 145000, bankCode: 'HDFC' },
      { id: 'acc_sbi', name: 'SBI Everyday Account', type: 'Checking', initialBalance: 42500, bankCode: 'SBI' },
      { id: 'acc_cash', name: 'Wallet Cash', type: 'Cash', initialBalance: 4800, bankCode: 'CASH' },
    ],
    creditCards: [
      {
        id: 'cc_hdfc',
        name: 'HDFC Regalia',
        limit: 200000,
        statementDay: 15,
        dueOffset: 20,
        notes: '4X reward points on dining & travel',
      },
      {
        id: 'cc_sbi',
        name: 'SBI SimplyCLICK',
        limit: 100000,
        statementDay: 10,
        dueOffset: 20,
        notes: '5X rewards on online shopping',
        lastPaidDate: dStr(-1, 25),
        lastPaidAmount: 6400,
      },
    ],
    transactions: [
      // Today & Recent Daily entries
      {
        id: 'tx_1',
        date: formatDateISO(today),
        type: 'expense',
        amount: 640,
        category: 'Groceries',
        accountId: 'acc_sbi',
        note: 'Fresh vegetables & dairy',
      },
      {
        id: 'tx_2',
        date: formatDateISO(today),
        type: 'expense',
        amount: 320,
        category: 'Transport',
        accountId: 'acc_cash',
        note: 'Metro & auto commute',
      },
      {
        id: 'tx_3',
        date: addDaysISO(today, -1),
        type: 'expense',
        amount: 1480,
        category: 'Dining',
        accountId: 'cc_hdfc',
        note: 'Dinner with colleagues',
      },
      {
        id: 'tx_4',
        date: addDaysISO(today, -2),
        type: 'expense',
        amount: 2150,
        category: 'Utilities & Bills',
        accountId: 'acc_hdfc',
        note: 'Broadband & electricity bill',
      },
      {
        id: 'tx_5',
        date: addDaysISO(today, -4),
        type: 'reward',
        amount: 450,
        category: 'Bonus / Cashback',
        accountId: 'acc_hdfc',
        note: 'UPI cashback reward',
      },
      // Current month salary & savings
      {
        id: 'tx_6',
        date: dStr(0, 1),
        type: 'income',
        amount: 92000,
        category: 'Salary',
        accountId: 'acc_hdfc',
        note: 'Monthly salary credit',
      },
      {
        id: 'tx_7',
        date: dStr(0, 3),
        type: 'savings',
        amount: 22000,
        category: 'FD / RD / Mutual Fund',
        accountId: 'acc_hdfc',
        note: 'Nifty 50 SIP & RD',
      },
      {
        id: 'tx_8',
        date: dStr(0, 5),
        type: 'expense',
        amount: 18500,
        category: 'Loan EMI',
        accountId: 'acc_hdfc',
        note: 'Home Loan monthly EMI',
      },
      {
        id: 'tx_9',
        date: dStr(0, 8),
        type: 'expense',
        amount: 5400,
        category: 'Shopping',
        accountId: 'cc_hdfc',
        note: 'Running shoes & apparel',
      },
      {
        id: 'tx_10',
        date: dStr(0, 11),
        type: 'expense',
        amount: 3250,
        category: 'Healthcare',
        accountId: 'acc_sbi',
        note: 'Annual dental & pharmacy',
      },
      // Earlier months this year for rich Yearly analytics
      {
        id: 'tx_11',
        date: dStr(-1, 1),
        type: 'income',
        amount: 92000,
        category: 'Salary',
        accountId: 'acc_hdfc',
        note: 'Monthly salary credit',
      },
      {
        id: 'tx_12',
        date: dStr(-1, 5),
        type: 'expense',
        amount: 18500,
        category: 'Loan EMI',
        accountId: 'acc_hdfc',
        note: 'Home Loan EMI',
      },
      {
        id: 'tx_13',
        date: dStr(-1, 12),
        type: 'expense',
        amount: 6400,
        category: 'Shopping',
        accountId: 'cc_sbi',
        note: 'Electronics & home accessories',
      },
      {
        id: 'tx_14',
        date: dStr(-1, 25),
        type: 'expense',
        amount: 6400,
        category: 'Credit Card Bill',
        accountId: 'acc_hdfc',
        note: 'Bill payment for SBI SimplyCLICK',
      },
      {
        id: 'tx_15',
        date: dStr(-1, 25),
        type: 'cc_payment',
        amount: 6400,
        category: 'Credit Card Bill',
        accountId: 'cc_sbi',
        note: 'Paid via HDFC Salary Savings',
      },
      {
        id: 'tx_16',
        date: dStr(-1, 18),
        type: 'savings',
        amount: 20000,
        category: 'FD / RD / Mutual Fund',
        accountId: 'acc_hdfc',
        note: 'Index fund SIP',
      },
      {
        id: 'tx_17',
        date: dStr(-2, 1),
        type: 'income',
        amount: 92000,
        category: 'Salary',
        accountId: 'acc_hdfc',
        note: 'Monthly salary credit',
      },
      {
        id: 'tx_18',
        date: dStr(-2, 6),
        type: 'expense',
        amount: 26800,
        category: 'Groceries',
        accountId: 'acc_sbi',
        note: 'Monthly household & festive supplies',
      },
      {
        id: 'tx_19',
        date: dStr(-2, 14),
        type: 'expense',
        amount: 18500,
        category: 'Loan EMI',
        accountId: 'acc_hdfc',
        note: 'Home Loan EMI',
      },
      {
        id: 'tx_20',
        date: dStr(-3, 1),
        type: 'income',
        amount: 105000,
        category: 'Salary',
        accountId: 'acc_hdfc',
        note: 'Salary + quarterly performance bonus',
      },
      {
        id: 'tx_21',
        date: dStr(-3, 10),
        type: 'expense',
        amount: 31200,
        category: 'Utilities & Bills',
        accountId: 'acc_hdfc',
        note: 'Annual insurance & utility prepay',
      },
      {
        id: 'tx_22',
        date: dStr(-3, 19),
        type: 'savings',
        amount: 28000,
        category: 'FD / RD / Mutual Fund',
        accountId: 'acc_hdfc',
        note: 'Fixed Deposit top-up',
      },
    ],
    loans: [
      {
        id: 'loan_home',
        name: 'Home Loan (SBI)',
        principal: 2400000,
        remainingBalance: 1945000,
        interestRate: 8.5,
        tenureMonths: 180,
        emiAmount: 23634,
        lender: 'State Bank of India',
      },
      {
        id: 'loan_car',
        name: 'Car Loan (HDFC)',
        principal: 650000,
        remainingBalance: 382000,
        interestRate: 9.2,
        tenureMonths: 48,
        emiAmount: 16236,
        lender: 'HDFC Bank',
      },
    ],
    chatHistory: [
      {
        id: 'chat_welcome',
        sender: 'assistant',
        text: 'Welcome to **RupeeFlow Pro**! Ask about your **daily or yearly expenses**, check **credit card bills**, simulate **loan interest**, or speak/type in **English, বাংলা, or Banglish** to log expenses.',
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const def = getDefaultState();
    return {
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : def.accounts,
      creditCards: Array.isArray(parsed.creditCards)
        ? parsed.creditCards
        : def.creditCards,
      transactions: Array.isArray(parsed.transactions)
        ? parsed.transactions
        : def.transactions,
      loans: Array.isArray(parsed.loans) ? parsed.loans : def.loans,
      chatHistory:
        Array.isArray(parsed.chatHistory) && parsed.chatHistory.length > 0
          ? parsed.chatHistory
          : def.chatHistory,
    };
  } catch {
    return getDefaultState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function computeBillingCycle(
  stmtDayInput: number,
  dueOffsetInput = 20
) {
  const stmtDay = Math.min(Math.max(Number(stmtDayInput) || 15, 1), 28);
  const dueOffset = Math.min(Math.max(Number(dueOffsetInput) || 20, 1), 45);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const year = today.getFullYear();
  const month = today.getMonth();

  let latestStmtDate = new Date(year, month, stmtDay);
  let nextStmtDate = new Date(year, month + 1, stmtDay);
  if (today.getDate() < stmtDay) {
    latestStmtDate = new Date(year, month - 1, stmtDay);
    nextStmtDate = new Date(year, month, stmtDay);
  }
  latestStmtDate.setHours(23, 59, 59, 999);
  nextStmtDate.setHours(0, 0, 0, 0);

  const dueDate = new Date(
    latestStmtDate.getFullYear(),
    latestStmtDate.getMonth(),
    latestStmtDate.getDate() + dueOffset
  );
  dueDate.setHours(0, 0, 0, 0);
  const nextDueDate = new Date(
    nextStmtDate.getFullYear(),
    nextStmtDate.getMonth(),
    nextStmtDate.getDate() + dueOffset
  );
  nextDueDate.setHours(0, 0, 0, 0);

  const cutoff = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - 7
  );
  const activeDueDate = dueDate >= cutoff ? dueDate : nextDueDate;
  const daysLeft = Math.round(
    (activeDueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  const isOverdue = daysLeft < 0;

  return {
    stmtDay,
    dueOffset,
    latestStmtDate,
    nextStmtDate,
    dueDate: activeDueDate,
    nextStmtStr: formatDateISO(nextStmtDate),
    dueDateStr: formatDateISO(activeDueDate),
    daysLeft,
    isOverdue,
  };
}

export function getCardMetrics(
  card: CreditCard,
  transactions: Transaction[]
): CardMetrics {
  const txs = transactions.filter((t) => t.accountId === card.id);
  const cycle = computeBillingCycle(card.statementDay || 15, card.dueOffset || 20);

  let totalExpenses = 0;
  let totalPayments = 0;
  let billedExpenses = 0;
  let unbilledExpenses = 0;
  const billedTxs: Transaction[] = [];
  const unbilledTxs: Transaction[] = [];

  txs.forEach((tx) => {
    const amt = Number(tx.amount) || 0;
    const txDate = new Date(`${tx.date}T12:00:00`);
    if (tx.type === 'expense') {
      totalExpenses += amt;
      if (txDate <= cycle.latestStmtDate) {
        billedExpenses += amt;
        billedTxs.push(tx);
      } else {
        unbilledExpenses += amt;
        unbilledTxs.push(tx);
      }
    } else if (tx.type === 'cc_payment') {
      totalPayments += amt;
    }
  });

  const outstanding = Math.max(0, totalExpenses - totalPayments);
  const available = Math.max(0, Number(card.limit) - outstanding);
  const utilization =
    card.limit > 0 ? Math.round((outstanding / Number(card.limit)) * 100) : 0;
  const statementDue = Math.max(0, billedExpenses - totalPayments);
  const minDue = Math.round(statementDue * 0.05);

  let status: 'PAID IN FULL' | 'Partial' | 'Unpaid' = 'PAID IN FULL';
  if (statementDue > 0 && totalPayments > 0) status = 'Partial';
  else if (statementDue > 0) status = 'Unpaid';

  const isOverdue = statementDue > 0 && cycle.isOverdue;

  return {
    outstanding,
    available,
    utilization,
    billedExpenses,
    unbilledExpenses,
    statementDue,
    minDue,
    totalPayments,
    status,
    billedTxs,
    unbilledTxs,
    stmtDay: cycle.stmtDay,
    dueOffset: cycle.dueOffset,
    nextStmtStr: cycle.nextStmtStr,
    dueDateStr: cycle.dueDateStr,
    daysLeft: cycle.daysLeft,
    isOverdue,
  };
}

export function getAccountBalance(
  account: Account,
  transactions: Transaction[]
): number {
  let bal = Number(account.initialBalance) || 0;
  transactions.forEach((tx) => {
    if (tx.accountId !== account.id) return;
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income' || tx.type === 'reward') {
      bal += amt;
    } else if (tx.type === 'expense' || tx.type === 'savings') {
      bal -= amt;
    }
  });
  return bal;
}

export function getPaymentMethodName(
  id: string,
  accounts: Account[],
  creditCards: CreditCard[]
): string {
  const acc = accounts.find((a) => a.id === id);
  if (acc) return acc.name;
  const cc = creditCards.find((c) => c.id === id);
  if (cc) return `${cc.name} (Card)`;
  return 'Unknown';
}

export function calculateEMI(
  principal: number,
  annualRate: number,
  tenureMonths: number
): number {
  if (principal <= 0 || tenureMonths <= 0) return 0;
  if (annualRate <= 0) return Math.round(principal / tenureMonths);
  const r = annualRate / 12 / 100;
  const pow = Math.pow(1 + r, tenureMonths);
  return Math.round((principal * r * pow) / (pow - 1));
}

export function filterTransactionsByPeriod(
  transactions: Transaction[],
  period: DashboardPeriod,
  selectedDate: string,
  selectedMonth: string, // YYYY-MM
  selectedYear: number
): Transaction[] {
  if (period === 'all') return transactions;
  if (period === 'daily') {
    return transactions.filter((t) => t.date === selectedDate);
  }
  if (period === 'monthly') {
    return transactions.filter((t) => t.date.startsWith(selectedMonth));
  }
  const yearPrefix = `${selectedYear}-`;
  return transactions.filter((t) => t.date.startsWith(yearPrefix));
}

function normalizeBengaliDigits(str: string): string {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return str.replace(/[০-৯]/g, (d) => String(bn.indexOf(d)));
}

type ResolvedEntity =
  | { kind: 'account'; account: Account; created?: boolean }
  | { kind: 'card'; card: CreditCard; created?: boolean };

const GENERIC_ACCOUNT_STOPWORDS = new Set([
  'a',
  'an',
  'the',
  'my',
  'me',
  'to',
  'from',
  'in',
  'into',
  'on',
  'for',
  'by',
  'via',
  'using',
  'with',
  'account',
  'bank',
  'card',
  'credit',
  'today',
  'yesterday',
  'tomorrow',
  'groceries',
  'dining',
  'food',
  'lunch',
  'dinner',
  'transport',
  'fuel',
  'shopping',
  'salary',
  'bill',
  'bills',
  'expense',
  'income',
  'transfer',
  'move',
  'shift',
  'send',
  'pay',
  'paid',
  'spent',
  'received',
  'rupees',
  'rs',
  'inr',
  'taka',
  'money',
  'cashback',
  'reward',
  'savings',
  'টাকা',
  'ট্রান্সফার',
  'করো',
]);

function cleanEntityPhrase(raw: string): string {
  return raw
    .replace(/\b\d+(?:,\d+)*(?:\.\d+)?\b/g, ' ')
    .replace(/\b(today|yesterday|for\s+[\w\s]+)$/i, '')
    .replace(/[^\w\s\u0980-\u09FF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function toTitleCase(str: string): string {
  return str
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function resolveAccountOrCard(
  phraseRaw: string,
  state: AppState,
  options: { allowCreate?: boolean; preferCard?: boolean; defaultKind?: 'account' | 'card' } = {}
): { entity: ResolvedEntity | null; nextState: AppState } {
  const phrase = cleanEntityPhrase(phraseRaw);
  const lower = phrase.toLowerCase();
  const mentionsCard =
    options.preferCard ||
    /\b(credit\s*card|card|cc)\b/i.test(lower) ||
    lower.includes('ক্রেডিট কার্ড') ||
    lower.includes('কার্ড');

  // 1. Score existing Credit Cards
  let bestCard: { card: CreditCard; score: number } | null = null;
  for (const card of state.creditCards) {
    const cLower = card.name.toLowerCase();
    let score = 0;
    if (lower && cLower === lower) score += 100;
    else if (lower && lower.includes(cLower)) score += 80;
    else {
      const tokens = cLower.split(/\s+/).filter((t) => t.length >= 2);
      for (const tok of tokens) {
        if (lower.includes(tok)) score += 35;
      }
    }
    if (mentionsCard && score > 0) score += 25;
    if (score > 0 && (!bestCard || score > bestCard.score)) {
      bestCard = { card, score };
    }
  }

  // 2. Score existing Bank / Cash Accounts
  let bestAcc: { account: Account; score: number } | null = null;
  for (const acc of state.accounts) {
    const aLower = acc.name.toLowerCase();
    let score = 0;
    if (lower && aLower === lower) score += 100;
    else if (lower && lower.includes(aLower)) score += 80;
    else if (acc.bankCode && lower.includes(acc.bankCode.toLowerCase())) {
      score += 65;
    } else {
      const tokens = aLower
        .split(/\s+/)
        .filter((t) => t.length >= 2 && !GENERIC_ACCOUNT_STOPWORDS.has(t));
      for (const tok of tokens) {
        if (lower.includes(tok)) score += 35;
      }
      if (acc.type === 'Cash' && /\b(cash|wallet|pocket)\b/i.test(lower)) {
        score += 45;
      }
      if (acc.type === 'Savings' && /\bsavings?\b/i.test(lower)) {
        score += 20;
      }
      if (acc.type === 'Investment' && /\b(invest|mutual|fd|rd)\b/i.test(lower)) {
        score += 25;
      }
    }
    if (!mentionsCard && score > 0) score += 15;
    if (score > 0 && (!bestAcc || score > bestAcc.score)) {
      bestAcc = { account: acc, score };
    }
  }

  if (bestCard && (!bestAcc || bestCard.score >= bestAcc.score)) {
    return {
      entity: { kind: 'card', card: bestCard.card },
      nextState: state,
    };
  }
  if (bestAcc) {
    return {
      entity: { kind: 'account', account: bestAcc.account },
      nextState: state,
    };
  }

  // 3. Auto-create a newly named Bank, Card, or "Other" account if requested
  if (options.allowCreate && phrase.length >= 2) {
    const meaningfulWords = phrase
      .split(/\s+/)
      .filter((w) => !GENERIC_ACCOUNT_STOPWORDS.has(w.toLowerCase()));

    const isExplicitOther = /\bother\b/i.test(lower);
    const labelBase =
      meaningfulWords.length > 0
        ? toTitleCase(meaningfulWords.join(' '))
        : isExplicitOther
          ? 'Other Account'
          : '';

    if (labelBase) {
      if (mentionsCard) {
        const cardName = labelBase.toLowerCase().includes('card')
          ? labelBase
          : `${labelBase} Card`;
        const newCard: CreditCard = {
          id: `cc_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          name: cardName,
          limit: 100000,
          statementDay: 15,
          dueOffset: 20,
          notes: 'Created from Smart Chat',
        };
        return {
          entity: { kind: 'card', card: newCard, created: true },
          nextState: {
            ...state,
            creditCards: [...state.creditCards, newCard],
          },
        };
      }

      const isWallet = /\b(cash|wallet|paytm|gpay|phonepe|upi)\b/i.test(lower);
      const isInv = /\b(fd|rd|mutual|sip|demat|zerodha|groww)\b/i.test(lower);
      const accType: Account['type'] = isWallet
        ? 'Cash'
        : isInv
          ? 'Investment'
          : /\bsaving/i.test(lower)
            ? 'Savings'
            : 'Checking';

      const newAcc: Account = {
        id: `acc_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        name: labelBase,
        type: accType,
        initialBalance: 0,
      };
      return {
        entity: { kind: 'account', account: newAcc, created: true },
        nextState: {
          ...state,
          accounts: [...state.accounts, newAcc],
        },
      };
    }
  }

  return { entity: null, nextState: state };
}

function detectCategory(lower: string, fallback: string): string {
  if (
    lower.includes('dining') ||
    lower.includes('food') ||
    lower.includes('dinner') ||
    lower.includes('lunch') ||
    lower.includes('breakfast') ||
    lower.includes('coffee') ||
    lower.includes('restaurant') ||
    lower.includes('swiggy') ||
    lower.includes('zomato') ||
    lower.includes('খাবার') ||
    lower.includes('ডাইনিং')
  ) {
    return 'Dining';
  }
  if (lower.includes('grocer') || lower.includes('milk') || lower.includes('vegetable') || lower.includes('বাজার')) {
    return 'Groceries';
  }
  if (
    lower.includes('fuel') ||
    lower.includes('petrol') ||
    lower.includes('diesel') ||
    lower.includes('transport') ||
    lower.includes('uber') ||
    lower.includes('ola') ||
    lower.includes('metro') ||
    lower.includes('auto') ||
    lower.includes('cab') ||
    lower.includes('পেট্রোল')
  ) {
    return 'Transport';
  }
  if (
    lower.includes('electric') ||
    lower.includes('recharge') ||
    lower.includes('wifi') ||
    lower.includes('broadband') ||
    lower.includes('rent') ||
    lower.includes('utilities') ||
    lower.includes('বিল')
  ) {
    return 'Utilities & Bills';
  }
  if (lower.includes('health') || lower.includes('doctor') || lower.includes('medicine') || lower.includes('pharmacy')) {
    return 'Healthcare';
  }
  if (lower.includes('emi')) {
    return 'Loan EMI';
  }
  if (lower.includes('shop') || lower.includes('amazon') || lower.includes('flipkart') || lower.includes('clothes')) {
    return 'Shopping';
  }
  if (lower.includes('salary') || lower.includes('বেতন')) {
    return 'Salary';
  }
  if (lower.includes('cashback') || lower.includes('reward') || lower.includes('bonus')) {
    return 'Bonus / Cashback';
  }
  if (lower.includes('mutual') || lower.includes('sip') || lower.includes('fd') || lower.includes('rd')) {
    return 'FD / RD / Mutual Fund';
  }
  return fallback;
}

function extractTxDate(normalized: string, lower: string): string {
  const isoMatch = normalized.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (isoMatch) return isoMatch[1];
  const d = new Date();
  if (lower.includes('yesterday') || lower.includes('গতকাল')) {
    d.setDate(d.getDate() - 1);
  }
  return formatDateISO(d);
}

function extractAmount(normalized: string): number | null {
  const cleaned = normalized
    .replace(/\b\d{4}-\d{2}-\d{2}\b/g, ' ')
    .replace(/\d+(?:\.\d+)?\s*%/g, ' ');
  const match = cleaned.match(/(\d+(?:,\d+)*(?:\.\d+)?)/);
  if (!match) return null;
  const val = Number(match[1].replace(/,/g, ''));
  return Number.isFinite(val) && val > 0 ? val : null;
}

function entityLabel(ent: ResolvedEntity): string {
  return ent.kind === 'card' ? `${ent.card.name} (Card)` : ent.account.name;
}

export function processSmartChatInput(
  rawText: string,
  state: AppState
): { reply: string; updatedState?: AppState } {
  const userText = rawText.trim();
  const normalized = normalizeBengaliDigits(userText);
  const lower = normalized.toLowerCase();
  const isBn = /[\u0980-\u09FF]/.test(userText);
  const txDate = extractTxDate(normalized, lower);
  const amount = extractAmount(normalized);

  const isCCWord =
    /\b(credit\s*card|card|cc)\b/i.test(lower) ||
    lower.includes('ক্রেডিট কার্ড') ||
    lower.includes('কার্ডের') ||
    lower.includes('কার্ডে');

  // 1. Transfer / Account-to-Account / Bank-to-Credit-Card Bill Payment
  const hasTransferVerb =
    /\b(transfer|move|shift|send)\b/i.test(lower) ||
    lower.includes('ট্রান্সফার') ||
    lower.includes('পাঠা');

  const isCCBillPayCommand =
    amount !== null &&
    /\b(pay|paid|settle|clear)\b/i.test(lower) &&
    isCCWord &&
    /\bfrom\b/i.test(lower);

  if (amount !== null && (hasTransferVerb || isCCBillPayCommand)) {
    let fromPhrase = '';
    let toPhrase = '';

    // Pattern A: "from <X> to/into <Y>"
    const fromToMatch = normalized.match(
      /\bfrom\s+(.+?)\s+(?:to|into)\s+(.+?)(?:\s+(?:today|yesterday|on\s+\d{4}-\d{2}-\d{2})|$)/i
    );
    // Pattern B: "to/into <Y> from <X>"
    const toFromMatch = normalized.match(
      /\b(?:to|into)\s+(.+?)\s+from\s+(.+?)(?:\s+(?:today|yesterday|on\s+\d{4}-\d{2}-\d{2})|$)/i
    );
    // Pattern C: "pay <Y card> bill from <X>"
    const payBillMatch = normalized.match(
      /\b(?:pay|paid|settle|clear)\s+(?:\d+(?:,\d+)*(?:\.\d+)?\s+)?(.+?)\s+from\s+(.+?)$/i
    );
    // Pattern D: Bengali/Banglish "<X> থেকে/theke <Y> তে/te"
    const bnTransferMatch = normalized.match(
      /([a-zA-Z0-9\s\u0980-\u09FF]+?)\s*(?:থেকে|theke)\s+([a-zA-Z0-9\s\u0980-\u09FF]+?)(?:\s*(?:তে|এ|te|e)\b|\s+\d)/i
    );

    if (fromToMatch) {
      fromPhrase = fromToMatch[1];
      toPhrase = fromToMatch[2];
    } else if (toFromMatch) {
      toPhrase = toFromMatch[1];
      fromPhrase = toFromMatch[2];
    } else if (payBillMatch && isCCBillPayCommand) {
      toPhrase = payBillMatch[1];
      fromPhrase = payBillMatch[2];
    } else if (bnTransferMatch) {
      fromPhrase = bnTransferMatch[1];
      toPhrase = bnTransferMatch[2];
    } else {
      const fromOnly = normalized.match(/\bfrom\s+(.+?)(?:\s+(?:to|into)|$)/i);
      const toOnly = normalized.match(/\b(?:to|into)\s+(.+?)(?:\s+from|$)/i);
      if (fromOnly) fromPhrase = fromOnly[1];
      if (toOnly) toPhrase = toOnly[1];
    }

    let workingState = state;
    const fromRes = resolveAccountOrCard(fromPhrase || lower, workingState, {
      allowCreate: Boolean(fromPhrase),
    });
    workingState = fromRes.nextState;

    const toRes = resolveAccountOrCard(toPhrase || lower, workingState, {
      allowCreate: Boolean(toPhrase),
      preferCard: isCCBillPayCommand,
    });
    workingState = toRes.nextState;

    const fromEnt =
      fromRes.entity ||
      (workingState.accounts[0]
        ? ({ kind: 'account', account: workingState.accounts[0] } as ResolvedEntity)
        : null);
    const toEnt = toRes.entity;

    if (!fromEnt || !toEnt) {
      return {
        reply: isBn
          ? 'ট্রান্সফার করতে উৎস এবং গন্তব্য অ্যাকাউন্ট উল্লেখ করুন, যেমন: *"Transfer 5000 from HDFC to SBI"*।'
          : 'Please specify both source and destination accounts, e.g. **"Transfer 5000 from HDFC to SBI"** or **"Transfer 8000 from SBI to HDFC Regalia card"**.',
      };
    }

    const fromId =
      fromEnt.kind === 'card' ? fromEnt.card.id : fromEnt.account.id;
    const toId = toEnt.kind === 'card' ? toEnt.card.id : toEnt.account.id;

    if (fromId === toId) {
      return {
        reply: isBn
          ? 'উৎস এবং গন্তব্য অ্যাকাউন্ট একই হতে পারে না। দুটি আলাদা অ্যাকাউন্ট বা কার্ড নির্বাচন করুন।'
          : `Source and destination resolved to the same account (**${entityLabel(fromEnt)}**). Please name two different accounts or cards.`,
      };
    }

    const now = Date.now();
    const createdNotes: string[] = [];
    if (fromEnt.created) createdNotes.push(`Created **${entityLabel(fromEnt)}**`);
    if (toEnt.created) createdNotes.push(`Created **${entityLabel(toEnt)}**`);
    const createdSuffix =
      createdNotes.length > 0 ? ` (${createdNotes.join(', ')})` : '';

    // Case 1: Bank/Cash -> Credit Card (Card Bill Payment)
    if (fromEnt.kind === 'account' && toEnt.kind === 'card') {
      const bankTx: Transaction = {
        id: `tx_${now}_bank`,
        date: txDate,
        type: 'expense',
        amount,
        category: 'Credit Card Bill',
        accountId: fromEnt.account.id,
        note: `Bill payment for ${toEnt.card.name}`,
      };
      const ccTx: Transaction = {
        id: `tx_${now}_cc`,
        date: txDate,
        type: 'cc_payment',
        amount,
        category: 'Credit Card Bill',
        accountId: toEnt.card.id,
        note: `Paid via ${fromEnt.account.name}`,
      };
      const nextCards = workingState.creditCards.map((c) =>
        c.id === toEnt.card.id
          ? { ...c, lastPaidDate: txDate, lastPaidAmount: amount }
          : c
      );

      return {
        reply: isBn
          ? `বিল পেমেন্ট সম্পন্ন! **${fromEnt.account.name}** থেকে **${toEnt.card.name}** কার্ডে **${formatINR(amount)}** পরিশোধ করা হয়েছে।${createdSuffix}`
          : `Transfer & Bill Payment logged! **${formatINR(amount)}** transferred from **${fromEnt.account.name}** to **${toEnt.card.name}** (${txDate}).${createdSuffix}`,
        updatedState: {
          ...workingState,
          creditCards: nextCards,
          transactions: [bankTx, ccTx, ...workingState.transactions],
        },
      };
    }

    // Case 2: Any Account/Card -> Any Bank/Cash Account (Standard Transfer)
    const outTx: Transaction = {
      id: `tx_${now}_out`,
      date: txDate,
      type: 'expense',
      amount,
      category: 'Other',
      accountId: fromId,
      note: `Transfer to ${entityLabel(toEnt)}`,
    };
    const inTx: Transaction = {
      id: `tx_${now}_in`,
      date: txDate,
      type: toEnt.kind === 'card' ? 'cc_payment' : 'income',
      amount,
      category: toEnt.kind === 'card' ? 'Credit Card Bill' : 'Other',
      accountId: toId,
      note: `Transfer from ${entityLabel(fromEnt)}`,
    };

    return {
      reply: isBn
        ? `ট্রান্সফার সম্পন্ন! **${entityLabel(fromEnt)}** থেকে **${entityLabel(toEnt)}**-এ **${formatINR(amount)}** ট্রান্সফার করা হয়েছে।${createdSuffix}`
        : `Transfer logged! **${formatINR(amount)}** moved from **${entityLabel(fromEnt)}** to **${entityLabel(toEnt)}** (${txDate}).${createdSuffix}`,
      updatedState: {
        ...workingState,
        transactions: [outTx, inTx, ...workingState.transactions],
      },
    };
  }

  // 2. Credit Card Bill / Payment Status Query (only when not logging an expense/payment)
  const isPayStatusQuery =
    lower.includes('bill') ||
    lower.includes('due') ||
    lower.includes('statement') ||
    lower.includes('full payment') ||
    lower.includes('বিল') ||
    lower.includes('বাকি') ||
    lower.includes('কত') ||
    lower.includes('koto') ||
    lower.includes('baki');

  const isLogActionWord =
    /\b(spent|spend|bought|expense|received|income|earned|added|deposit|credited|debited|log|add|save|saved|invest)\b/i.test(
      lower
    ) ||
    lower.includes('খরচ') ||
    lower.includes('পেয়েছি') ||
    lower.includes('কিনেছি') ||
    lower.includes('khoroch');

  if (
    (isCCWord && isPayStatusQuery && !isLogActionWord && amount === null) ||
    lower.includes('full payment done') ||
    lower.includes('what is my due') ||
    lower.includes('any cc due')
  ) {
    if (state.creditCards.length === 0) {
      return {
        reply: isBn
          ? 'আপনার কোনো ক্রেডিট কার্ড যুক্ত করা নেই। **Credit Cards** ট্যাবে গিয়ে কার্ড যোগ করুন।'
          : 'You have no credit cards added yet. Go to the **Credit Cards** tab to add one.',
      };
    }
    const matchedCard = state.creditCards.find(
      (c) =>
        lower.includes(c.name.toLowerCase()) ||
        lower.includes(c.name.split(' ')[0].toLowerCase())
    );
    const targetCards = matchedCard ? [matchedCard] : state.creditCards;
    const lines = targetCards
      .map((c) => {
        const m = getCardMetrics(c, state.transactions);
        if (m.status === 'PAID IN FULL') {
          const lastInfo = c.lastPaidDate
            ? isBn
              ? ` (সর্বশেষ পেমেন্ট: ${formatINR(c.lastPaidAmount || 0)}, তারিখ: ${c.lastPaidDate})`
              : ` (Last paid: ${formatINR(c.lastPaidAmount || 0)} on ${c.lastPaidDate})`
            : '';
          return `• **${c.name}**: PAID IN FULL${lastInfo}`;
        }
        const dueTiming = m.isOverdue
          ? isBn
            ? `মেয়াদ উত্তীর্ণ (${Math.abs(m.daysLeft)} দিন আগে)`
            : `OVERDUE (${Math.abs(m.daysLeft)}d ago)`
          : isBn
            ? `${m.daysLeft} দিন বাকি (ডিউ: ${m.dueDateStr})`
            : `${m.daysLeft} day${m.daysLeft === 1 ? '' : 's'} left (Due: ${m.dueDateStr})`;
        return isBn
          ? `• **${c.name}** [${m.status}]: বাকি **${formatINR(m.statementDue)}** | ${dueTiming}`
          : `• **${c.name}** [${m.status}]: Due **${formatINR(m.statementDue)}** | ${dueTiming}`;
      })
      .join('\n');

    return {
      reply: isBn
        ? `আপনার ক্রেডিট কার্ড পেমেন্ট স্ট্যাটাস:\n\n${lines}`
        : `Here is your credit card payment status:\n\n${lines}`,
    };
  }

  // 3. Loan Interest Rate Query
  if (
    (lower.includes('loan') ||
      lower.includes('লোন') ||
      lower.includes('ঋণ') ||
      lower.includes('interest') ||
      lower.includes('সুদ') ||
      lower.includes('sud')) &&
    (lower.includes('%') ||
      lower.includes('increase') ||
      lower.includes('decrease') ||
      lower.includes('rate') ||
      lower.includes('বাড়লে') ||
      lower.includes('কমলে') ||
      lower.includes('barle') ||
      lower.includes('komle'))
  ) {
    const loan = state.loans[0];
    if (!loan) {
      return {
        reply: isBn
          ? 'কোনো সক্রিয় লোন পাওয়া যায়নি। **Loans** ট্যাবে লোন যোগ করুন।'
          : 'No active loans found. Add a loan in the **Loans** tab first.',
      };
    }
    const pctMatch = normalized.match(/(\d+(?:\.\d+)?)\s*%/);
    const delta = pctMatch ? Number(pctMatch[1]) : 1;
    const isDecrease =
      lower.includes('decrease') ||
      lower.includes('reduce') ||
      lower.includes('কমলে') ||
      lower.includes('komle');
    const newRate = Math.max(
      0.1,
      loan.interestRate + (isDecrease ? -delta : delta)
    );
    const curEmi = calculateEMI(
      loan.remainingBalance,
      loan.interestRate,
      Math.max(12, Math.round(loan.tenureMonths * 0.7))
    );
    const simEmi = calculateEMI(
      loan.remainingBalance,
      newRate,
      Math.max(12, Math.round(loan.tenureMonths * 0.7))
    );
    const diff = simEmi - curEmi;

    return {
      reply: isBn
        ? `**${loan.name}**-এর সুদের হার ${loan.interestRate}% থেকে **${newRate.toFixed(2)}%** হলে আনুমানিক মাসিক EMI হবে **${formatINR(simEmi)}** (${diff >= 0 ? '+' : ''}${formatINR(diff)}/মাস পরিবর্তন)।`
        : `If **${loan.name}** moves from ${loan.interestRate}% to **${newRate.toFixed(2)}%**, estimated EMI changes from ${formatINR(curEmi)} to **${formatINR(simEmi)}** (${diff >= 0 ? '+' : ''}${formatINR(diff)}/month).`,
    };
  }

  // 4. Add Any Transaction: Savings, Income/Reward, or Expense (Bank, Card, Wallet, or Other)
  if (amount !== null) {
    const hasSavingsVerb =
      /\b(save|saved|invest|invested|sip|fd|rd|mutual\s*fund)\b/i.test(lower) ||
      lower.includes('সঞ্চয়');
    const hasRewardVerb =
      /\b(cashback|reward|bonus|refund)\b/i.test(lower) ||
      lower.includes('ক্যাশব্যাক');
    const hasIncomeVerb =
      /\b(received|receive|salary|income|earned|earn|credited|credit|deposit|deposited|got)\b/i.test(
        lower
      ) ||
      ( /\b(add|added)\b/i.test(lower) && /\b(to|in|into)\b/i.test(lower) ) ||
      lower.includes('পেয়েছি') ||
      lower.includes('বেতন') ||
      lower.includes('আয়') ||
      lower.includes('জমা');
    const hasSpendVerb =
      /\b(spent|spend|paid|pay|bought|buy|expense|deduct|debited|charged|used)\b/i.test(
        lower
      ) ||
      lower.includes('খরচ') ||
      lower.includes('দিয়েছি') ||
      lower.includes('কিনেছি') ||
      lower.includes('khoroch') ||
      lower.includes('korlam');

    // Also allow shorthand entries like "500 groceries SBI" or "1200 dining HDFC card"
    const detectedCategory = detectCategory(lower, 'Other');
    const hasAccountConnector = /\b(from|using|via|in|into|to|on|at)\s+([a-z0-9\s]+)$/i.exec(
      normalized
    );

    if (
      hasSavingsVerb ||
      hasRewardVerb ||
      hasIncomeVerb ||
      hasSpendVerb ||
      detectedCategory !== 'Other' ||
      hasAccountConnector
    ) {
      // Extract account/card phrase if specified via connector
      const connectorMatch = normalized.match(
        /\b(?:from|using|via|into|in|to|by)\s+([a-zA-Z0-9\s\u0980-\u09FF]+?)(?:\s+(?:for|on|today|yesterday|\d{4}-\d{2}-\d{2})|$)/i
      );
      const targetPhrase = connectorMatch ? connectorMatch[1] : normalized;

      const resolved = resolveAccountOrCard(targetPhrase, state, {
        allowCreate: Boolean(connectorMatch),
        preferCard: isCCWord,
      });

      const workingState = resolved.nextState;
      const entity: ResolvedEntity | null =
        resolved.entity ||
        (isCCWord && workingState.creditCards[0]
          ? { kind: 'card', card: workingState.creditCards[0] }
          : workingState.accounts[0]
            ? { kind: 'account', account: workingState.accounts[0] }
            : workingState.creditCards[0]
              ? { kind: 'card', card: workingState.creditCards[0] }
              : null);

      if (!entity) {
        return {
          reply: isBn
            ? 'প্রথমে একটি ব্যাংক অ্যাকাউন্ট বা ক্রেডিট কার্ড যোগ করুন।'
            : 'Please add a bank account or credit card first, or specify one like "from HDFC".',
        };
      }

      const targetId =
        entity.kind === 'card' ? entity.card.id : entity.account.id;
      const createdNote = entity.created
        ? ` (Created account **${entityLabel(entity)}**)`
        : '';

      // 4A. Savings / Investment
      if (hasSavingsVerb && !hasSpendVerb) {
        const newTx: Transaction = {
          id: `tx_${Date.now()}`,
          date: txDate,
          type: 'savings',
          amount,
          category: 'FD / RD / Mutual Fund',
          accountId: targetId,
          note: userText,
        };
        return {
          reply: isBn
            ? `সঞ্চয় যুক্ত হয়েছে! **${entityLabel(entity)}** থেকে **${formatINR(amount)}** সেভিংস হিসেবে সেভ করা হয়েছে।${createdNote}`
            : `Savings logged! **${formatINR(amount)}** allocated from **${entityLabel(entity)}** (${txDate}).${createdNote}`,
          updatedState: {
            ...workingState,
            transactions: [newTx, ...workingState.transactions],
          },
        };
      }

      // 4B. Income / Reward / Cashback
      if ((hasIncomeVerb || hasRewardVerb) && !hasSpendVerb) {
        const txType = hasRewardVerb && !lower.includes('salary') ? 'reward' : 'income';
        const cat =
          txType === 'reward'
            ? 'Bonus / Cashback'
            : detectedCategory === 'Other'
              ? 'Salary'
              : detectedCategory;
        const newTx: Transaction = {
          id: `tx_${Date.now()}`,
          date: txDate,
          type: txType,
          amount,
          category: cat,
          accountId: targetId,
          note: userText,
        };
        return {
          reply: isBn
            ? `আয় যুক্ত হয়েছে! **${entityLabel(entity)}**-এ **${formatINR(amount)}** (${cat}) যোগ করা হয়েছে।${createdNote}`
            : `${txType === 'reward' ? 'Reward' : 'Income'} logged! **${formatINR(amount)}** (${cat}) credited to **${entityLabel(entity)}** (${txDate}).${createdNote}`,
          updatedState: {
            ...workingState,
            transactions: [newTx, ...workingState.transactions],
          },
        };
      }

      // 4C. Expense (Bank, Cash, Credit Card, or Other)
      const expCat =
        detectedCategory === 'Other' && entity.kind === 'card'
          ? 'Shopping'
          : detectedCategory;
      const newTx: Transaction = {
        id: `tx_${Date.now()}`,
        date: txDate,
        type: 'expense',
        amount,
        category: expCat,
        accountId: targetId,
        note: userText,
      };
      return {
        reply: isBn
          ? `খরচ সেভ হয়েছে! **${entityLabel(entity)}** থেকে **${formatINR(amount)}** (${expCat}) খরচ হিসেবে যুক্ত হয়েছে।${createdNote}`
          : `Expense logged! **${formatINR(amount)}** (${expCat}) recorded on **${entityLabel(entity)}** (${txDate}).${createdNote}`,
        updatedState: {
          ...workingState,
          transactions: [newTx, ...workingState.transactions],
        },
      };
    }
  }

  // 5. Daily / Yearly / Balance Summary Queries
  const todayISO = formatDateISO(new Date());
  const currentYear = String(new Date().getFullYear());
  if (
    lower.includes('today') ||
    lower.includes('daily') ||
    lower.includes('আজ') ||
    lower.includes('ajker')
  ) {
    const todayExp = state.transactions
      .filter((t) => t.date === todayISO && t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
    return {
      reply: isBn
        ? `আজ (${todayISO}) আপনার মোট খরচ **${formatINR(todayExp)}**।`
        : `Your total expense today (${todayISO}) is **${formatINR(todayExp)}**.`,
    };
  }

  if (
    lower.includes('year') ||
    lower.includes('yearly') ||
    lower.includes('annual') ||
    lower.includes('বছর') ||
    lower.includes('bochor')
  ) {
    const yearlyTxs = state.transactions.filter((t) =>
      t.date.startsWith(currentYear)
    );
    const yInc = yearlyTxs
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const yExp = yearlyTxs
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
    const ySav = yearlyTxs
      .filter((t) => t.type === 'savings')
      .reduce((s, t) => s + t.amount, 0);

    return {
      reply: isBn
        ? `${currentYear} সালের বার্ষিক হিসাব — আয়: **${formatINR(yInc)}**, খরচ: **${formatINR(yExp)}**, সঞ্চয়: **${formatINR(ySav)}**।`
        : `${currentYear} Yearly Summary — Income: **${formatINR(yInc)}** | Expenses: **${formatINR(yExp)}** | Savings: **${formatINR(ySav)}**.`,
    };
  }

  if (
    lower.includes('balance') ||
    lower.includes('ব্যালেন্স') ||
    lower.includes('টাকা আছে')
  ) {
    const totalBal = state.accounts.reduce(
      (sum, acc) => sum + getAccountBalance(acc, state.transactions),
      0
    );
    const breakdown = state.accounts
      .map(
        (acc) =>
          `• **${acc.name}**: ${formatINR(getAccountBalance(acc, state.transactions))}`
      )
      .join('\n');
    return {
      reply: isBn
        ? `আপনার মোট ব্যাংক ব্যালেন্স **${formatINR(totalBal)}**:\n\n${breakdown}`
        : `Total liquid balance across all accounts is **${formatINR(totalBal)}**:\n\n${breakdown}`,
    };
  }

  return {
    reply: isBn
      ? 'আমি যেকোনো আয়, খরচ বা ট্রান্সফার যোগ করতে পারি! যেমন: *"Spent 1200 on dining using HDFC credit card"*, *"Received 50000 salary in HDFC"*, বা *"Transfer 5000 from HDFC to SBI"*।'
      : 'You can log **income**, **expenses**, or **transfers** between any bank, card, or wallet:\n• *"Spent 1200 on dining using HDFC credit card"*\n• *"Received 50000 salary in HDFC"*\n• *"Transfer 5000 from HDFC to SBI"*\n• *"Pay 6000 HDFC card bill from SBI"*',
  };
}
