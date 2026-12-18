export type TabId =
  | 'dashboard'
  | 'ledger'
  | 'accounts'
  | 'creditcards'
  | 'loans'
  | 'chat';

export type DashboardPeriod = 'daily' | 'monthly' | 'yearly' | 'all';

export type ThemeMode = 'dark' | 'light';
export type ProAccent = 'emerald' | 'sapphire' | 'amber';

export type TransactionType =
  | 'income'
  | 'expense'
  | 'savings'
  | 'reward'
  | 'cc_payment';

export const TRANSACTION_CATEGORIES = [
  'Groceries',
  'Dining',
  'Utilities & Bills',
  'Transport',
  'Loan EMI',
  'Credit Card Bill',
  'Healthcare',
  'Shopping',
  'Salary',
  'Bonus / Cashback',
  'FD / RD / Mutual Fund',
  'Other',
] as const;

export interface Account {
  id: string;
  name: string;
  type: 'Savings' | 'Checking' | 'Cash' | 'Investment';
  initialBalance: number;
  bankCode?: string;
}

export interface CreditCard {
  id: string;
  name: string;
  limit: number;
  statementDay: number;
  dueOffset: number;
  notes?: string;
  lastPaidDate?: string;
  lastPaidAmount?: number;
}

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: TransactionType;
  amount: number;
  category: string;
  accountId: string;
  note?: string;
}

export interface Loan {
  id: string;
  name: string;
  principal: number;
  remainingBalance: number;
  interestRate: number; // annual %
  tenureMonths: number;
  emiAmount: number;
  lender?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface AppState {
  accounts: Account[];
  creditCards: CreditCard[];
  transactions: Transaction[];
  loans: Loan[];
  chatHistory: ChatMessage[];
}

export interface CardMetrics {
  outstanding: number;
  available: number;
  utilization: number;
  billedExpenses: number;
  unbilledExpenses: number;
  statementDue: number;
  minDue: number;
  totalPayments: number;
  status: 'PAID IN FULL' | 'Partial' | 'Unpaid';
  billedTxs: Transaction[];
  unbilledTxs: Transaction[];
  stmtDay: number;
  dueOffset: number;
  nextStmtStr: string;
  dueDateStr: string;
  daysLeft: number;
  isOverdue: boolean;
}
