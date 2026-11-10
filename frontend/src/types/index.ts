export type UserRole = 'USER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  phone?: string;
  joinedDate: string;
}

export type TransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER';
export type TransactionStatus = 'VERIFIED' | 'PENDING' | 'MANUAL';
export type PaymentMethod = 'UPI' | 'NET_BANKING' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'CASH' | 'AUTO_DEBIT';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  merchant?: string;
  amount: number;
  type: TransactionType;
  category: string;
  account: string;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  isImported: boolean;
  notes?: string;
}

export interface FinancialAccount {
  id: string;
  name: string;
  bankName: string;
  accountNumberMasked: string;
  accountType: 'SAVINGS' | 'CURRENT' | 'SALARY' | 'INVESTMENT' | 'CREDIT_CARD';
  balance: number;
  lastSynced: string;
  syncStatus: 'SYNCED' | 'SYNCING' | 'FAILED' | 'PENDING';
  isMock: boolean;
}

export interface BudgetCategory {
  id: string;
  name: string;
  allocated: number;
  spent: number;
  iconName: string;
  color: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category: string;
}

export interface MonthlyTrend {
  month: string;
  income: number;
  expenses: number;
  savings: number;
  balance: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'INFO' | 'WARNING' | 'SUCCESS' | 'ALERT';
  read: boolean;
}
