import type { FinancialAccount, Transaction, BudgetCategory, SavingsGoal, MonthlyTrend, NotificationItem, User } from '../types';

export const MOCK_CURRENT_USER: User = {
  id: 'usr_001',
  name: 'ujjwal dubey',
  email: 'ujjwaldubey29aug@gmail.com',
  role: 'USER',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
  phone: '+91 98765 43210',
  joinedDate: 'Jan 2024'
};

export const MOCK_ADMIN_USER: User = {
  id: 'adm_001',
  name: 'ujjwal dubey (Admin)',
  email: 'admin@arthshakti.in',
  role: 'ADMIN',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
  joinedDate: 'Nov 2023'
};

export const MOCK_ACCOUNTS: FinancialAccount[] = [
  {
    id: 'acc_hdfc_01',
    name: 'HDFC Corporate Salary',
    bankName: 'HDFC Bank',
    accountNumberMasked: '•••• 4892',
    accountType: 'SALARY',
    balance: 215450.00,
    lastSynced: '2 mins ago',
    syncStatus: 'SYNCED',
    isMock: true
  },
  {
    id: 'acc_icici_02',
    name: 'ICICI Emergency Savings',
    bankName: 'ICICI Bank',
    accountNumberMasked: '•••• 9104',
    accountType: 'SAVINGS',
    balance: 141339.00,
    lastSynced: '15 mins ago',
    syncStatus: 'SYNCED',
    isMock: true
  },
  {
    id: 'acc_zerodha_03',
    name: 'Zerodha Mutual Funds & Equity',
    bankName: 'Zerodha Broking Ltd',
    accountNumberMasked: '•••• 7721',
    accountType: 'INVESTMENT',
    balance: 100000.00,
    lastSynced: 'Today, 09:30 AM',
    syncStatus: 'SYNCED',
    isMock: true
  }
];

export const MOCK_MONTHLY_TRENDS: MonthlyTrend[] = [
  { month: 'Jan', income: 115000, expenses: 54000, savings: 61000, balance: 260000 },
  { month: 'Feb', income: 115000, expenses: 58000, savings: 57000, balance: 295000 },
  { month: 'Mar', income: 120000, expenses: 62000, savings: 58000, balance: 320000 },
  { month: 'Apr', income: 118000, expenses: 49000, savings: 69000, balance: 345000 },
  { month: 'May', income: 122000, expenses: 65000, savings: 57000, balance: 362000 },
  { month: 'Jun', income: 120000, expenses: 59000, savings: 61000, balance: 379000 },
  { month: 'Jul', income: 125000, expenses: 71000, savings: 54000, balance: 395000 },
  { month: 'Aug', income: 125000, expenses: 63000, savings: 62000, balance: 412000 },
  { month: 'Sep', income: 125000, expenses: 67000, savings: 58000, balance: 428000 },
  { month: 'Oct', income: 130000, expenses: 74000, savings: 56000, balance: 444000 },
  { month: 'Nov', income: 128000, expenses: 66000, savings: 62000, balance: 450000 },
  { month: 'Dec', income: 135000, expenses: 68211, savings: 66789, balance: 456789 }
];

export const MOCK_SPENDING_CATEGORIES: { name: string; value: number; color: string; percent: number }[] = [
  { name: 'Food & Dining', value: 24500, color: '#d9b99b', percent: 60 },
  { name: 'Shopping', value: 16800, color: 'var(--brand-red)', percent: 60 },
  { name: 'Utilities & Bills', value: 12400, color: 'var(--brand-red)', percent: 50 },
  { name: 'Travel & Commute', value: 8900, color: '#E85D2F', percent: 40 },
  { name: 'Healthcare & Fitness', value: 5611, color: '#10b981', percent: 25 }
];

export const MOCK_BUDGETS: BudgetCategory[] = [
  { id: 'b_1', name: 'Food & Dining', allocated: 28000, spent: 24500, iconName: 'Utensils', color: '#d9b99b' },
  { id: 'b_2', name: 'Shopping & Apparel', allocated: 20000, spent: 16800, iconName: 'ShoppingBag', color: 'var(--brand-red)' },
  { id: 'b_3', name: 'Utilities & Subscriptions', allocated: 15000, spent: 12400, iconName: 'Zap', color: 'var(--brand-red)' },
  { id: 'b_4', name: 'Travel & Mobility', allocated: 12000, spent: 8900, iconName: 'Car', color: '#E85D2F' },
  { id: 'b_5', name: 'Healthcare & Wellness', allocated: 10000, spent: 5611, iconName: 'HeartPulse', color: '#10b981' }
];

export const MOCK_GOALS: SavingsGoal[] = [
  { id: 'g_1', title: 'Emergency Rainy Day Fund', targetAmount: 300000, currentAmount: 240000, deadline: 'Dec 2026', category: 'Security' },
  { id: 'g_2', title: 'Tata Nexon EV Down-payment', targetAmount: 400000, currentAmount: 160000, deadline: 'Jul 2027', category: 'Vehicle' },
  { id: 'g_3', title: 'Annual Family Vacation (Himachal)', targetAmount: 100000, currentAmount: 75000, deadline: 'May 2027', category: 'Leisure' }
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx_101',
    date: 'Today, 01:24 PM',
    description: 'Swiggy Gourmet Dinner Delivery',
    merchant: 'Swiggy',
    amount: 1420.00,
    type: 'EXPENSE',
    category: 'Food & Dining',
    account: 'HDFC Corporate Salary',
    paymentMethod: 'UPI',
    status: 'VERIFIED',
    isImported: true,
    notes: 'Dinner with family'
  },
  {
    id: 'tx_102',
    date: 'Yesterday, 06:15 PM',
    description: 'DMart Supermarket Grocery Restock',
    merchant: 'Avenue Supermarts (DMart)',
    amount: 4850.00,
    type: 'EXPENSE',
    category: 'Shopping',
    account: 'HDFC Corporate Salary',
    paymentMethod: 'DEBIT_CARD',
    status: 'VERIFIED',
    isImported: true
  },
  {
    id: 'tx_103',
    date: '20 Oct 2026, 11:30 AM',
    description: 'BESCOM Electricity Bill Payment',
    merchant: 'BESCOM Portal',
    amount: 2340.00,
    type: 'EXPENSE',
    category: 'Utilities & Bills',
    account: 'ICICI Emergency Savings',
    paymentMethod: 'NET_BANKING',
    status: 'VERIFIED',
    isImported: true
  },
  {
    id: 'tx_104',
    date: '18 Oct 2026, 09:12 AM',
    description: 'TCS Monthly Professional Salary Credit',
    merchant: 'Tata Consultancy Services',
    amount: 125000.00,
    type: 'INCOME',
    category: 'Salary',
    account: 'HDFC Corporate Salary',
    paymentMethod: 'NET_BANKING',
    status: 'VERIFIED',
    isImported: true
  },
  {
    id: 'tx_105',
    date: '15 Oct 2026, 04:00 PM',
    description: 'Zerodha Coin Nifty 50 Index SIP',
    merchant: 'Zerodha Broking Ltd',
    amount: 20000.00,
    type: 'EXPENSE',
    category: 'Investment',
    account: 'HDFC Corporate Salary',
    paymentMethod: 'AUTO_DEBIT',
    status: 'VERIFIED',
    isImported: true
  },
  {
    id: 'tx_106',
    date: '12 Oct 2026, 08:45 PM',
    description: 'Uber Premier Airport Ride',
    merchant: 'Uber India',
    amount: 1250.00,
    type: 'EXPENSE',
    category: 'Travel & Commute',
    account: 'HDFC Corporate Salary',
    paymentMethod: 'UPI',
    status: 'VERIFIED',
    isImported: true
  },
  {
    id: 'tx_107',
    date: '08 Oct 2026, 02:15 PM',
    description: 'Cult.fit Annual Fitness Pass',
    merchant: 'Curefit Healthcare',
    amount: 5611.00,
    type: 'EXPENSE',
    category: 'Healthcare & Fitness',
    account: 'HDFC Corporate Salary',
    paymentMethod: 'CREDIT_CARD',
    status: 'VERIFIED',
    isImported: false,
    notes: 'Annual gym and yoga subscription'
  }
];

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_1',
    title: 'Budget Alert (87.5% Reached)',
    message: 'You have spent ₹24,500 of your ₹28,000 Food & Dining budget this month.',
    timestamp: '1 hour ago',
    type: 'WARNING',
    read: false
  },
  {
    id: 'notif_2',
    title: 'Bank Accounts Synced',
    message: 'HDFC Bank & ICICI Bank accounts were successfully synchronized with 6 new transactions.',
    timestamp: '2 hours ago',
    type: 'SUCCESS',
    read: false
  },
  {
    id: 'notif_3',
    title: 'Arth AI Weekly Summary',
    message: 'Your discretionary spending dropped by 12% this week compared to last week. Great discipline!',
    timestamp: '1 day ago',
    type: 'INFO',
    read: true
  }
];

export const ARTH_AI_SUGGESTIONS = [
  'How should I allocate my idle ₹1,40,000 cash?',
  'Should I prepay my 8.8% loan or invest in an equity SIP?',
  'Should I invest lump sum or start a 12-month STP?',
  'Where did my money go this month?',
  'How much can I spend within my budget?',
  'Show my income vs expenses summary.'
];
