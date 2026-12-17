import React, { useEffect, useRef, useState } from 'react';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { BudgetsPage } from './pages/BudgetsPage';
import { InvestmentsPage } from './pages/InvestmentsPage';
import { ReportsPage } from './pages/ReportsPage';
import { ArthAIPage } from './pages/ArthAIPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AddTransactionModal } from './components/common/AddTransactionModal';
import { EditTransactionModal } from './components/common/EditTransactionModal';
import { BankSyncModal } from './components/common/BankSyncModal';
import { NotificationsDrawer } from './components/common/NotificationsDrawer';
import { ArthAIQuickWidget } from './components/common/ArthAIQuickWidget';

import {
  MOCK_ACCOUNTS,
  MOCK_TRANSACTIONS,
  MOCK_MONTHLY_TRENDS,
  MOCK_SPENDING_CATEGORIES,
  MOCK_BUDGETS,
  MOCK_GOALS,
  MOCK_NOTIFICATIONS
} from './mock/mockData';
import { ApiError, ApiService, type CreateAccountRequest, type ReportSummaryDto, type TransactionRecord } from './services/api';
import type { 
  User, Transaction, FinancialAccount, 
  BudgetCategory, SavingsGoal, NotificationItem, MonthlyTrend 
} from './types';

const SPENDING_PALETTE = ['#d9b99b', 'var(--brand-red)', '#E85D2F', '#10b981', '#38bdf8'];

function getCurrentMonthRange(): { startDate: string; endDate: string } {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return {
    startDate: `${year}-${month}-01`,
    endDate: `${year}-${month}-${day}`,
  };
}

function deriveMonthlyTrends(txList: TransactionRecord[], totalBalance: number): MonthlyTrend[] {
  if (txList.length === 0) return [];
  const monthMap = new Map<string, { income: number; expenses: number }>();

  for (const tx of txList) {
    if (!tx.createdAt) continue;
    const parsed = new Date(tx.createdAt);
    if (Number.isNaN(parsed.getTime())) continue;
    const label = parsed.toLocaleString('en-US', { month: 'short' });
    const entry = monthMap.get(label) || { income: 0, expenses: 0 };
    if (tx.type === 'INCOME') entry.income += tx.amount;
    else if (tx.type === 'EXPENSE') entry.expenses += tx.amount;
    monthMap.set(label, entry);
  }

  return Array.from(monthMap.entries()).map(([month, vals]) => ({
    month,
    income: vals.income,
    expenses: vals.expenses,
    savings: vals.income - vals.expenses,
    balance: totalBalance,
  }));
}

function deriveSpendingCategories(
  summary: ReportSummaryDto
): { name: string; value: number; color: string; percent: number }[] {
  return summary.categorySummaries.map((c, idx) => ({
    name: c.category,
    value: Number(c.totalAmount ?? 0),
    color: SPENDING_PALETTE[idx % SPENDING_PALETTE.length],
    percent: Math.round(Number(c.percentage ?? 0)),
  }));
}

export const App: React.FC = () => {
  // Authentication & User State (Defaults to login page on load)
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authView, setAuthView] = useState<'app' | 'login' | 'register'>('login');
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(() => Boolean(ApiService.getToken()));

  // Navigation State
  const [activeTab, setActiveTab] = useState('overview');
  const [activeSidebarSection, setActiveSidebarSection] = useState('overview');

  // Financial Data State (Initialized empty; populated from backend for USER or demo data for ADMIN)
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<BudgetCategory[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [monthlyTrends, setMonthlyTrends] = useState<MonthlyTrend[]>([]);
  const [spendingCategories, setSpendingCategories] = useState<{ name: string; value: number; color: string; percent: number }[]>([]);
  const [reportSummary, setReportSummary] = useState<ReportSummaryDto | null>(null);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const requestEpochRef = useRef(0);
  const isMutationRef = useRef(false);

  // Modals State
  const [addTxOpen, setAddTxOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [bankSyncOpen, setBankSyncOpen] = useState(false);
  const [notifsOpen, setNotifsOpen] = useState(false);
  const [arthAIWidgetOpen, setArthAIWidgetOpen] = useState(false);
  const [aiInitialQuery, setAiInitialQuery] = useState<string | undefined>(undefined);

  // Computed Values
  const isAdminUser = currentUser?.role === 'ADMIN';
  const monthlyExpenses = isAdminUser ? 68211.00 : Number(reportSummary?.totalExpense ?? 0);
  const monthlyIncome = isAdminUser ? 125000.00 : Number(reportSummary?.totalIncome ?? 0);
  const topCategory = isAdminUser
    ? { name: 'Food & Dining', amount: 24500, percent: 60 }
    : spendingCategories.length > 0
      ? { name: spendingCategories[0].name, amount: spendingCategories[0].value, percent: spendingCategories[0].percent }
      : { name: 'None', amount: 0, percent: 0 };

  const clearFinancialState = () => {
    setAccounts([]);
    setTransactions([]);
    setBudgets([]);
    setGoals([]);
    setNotifications([]);
    setMonthlyTrends([]);
    setSpendingCategories([]);
    setReportSummary(null);
    setDataError(null);
    setIsDataLoading(false);
  };

  const loadFinancialDataForUser = async (user: User) => {
    const epoch = ++requestEpochRef.current;

    if (user.role === 'ADMIN') {
      setAccounts(MOCK_ACCOUNTS);
      setTransactions(MOCK_TRANSACTIONS);
      setBudgets(MOCK_BUDGETS);
      setGoals(MOCK_GOALS);
      setNotifications(MOCK_NOTIFICATIONS);
      setMonthlyTrends(MOCK_MONTHLY_TRENDS);
      setSpendingCategories(MOCK_SPENDING_CATEGORIES);
      setReportSummary(null);
      setDataError(null);
      setIsDataLoading(false);
      return;
    }

    clearFinancialState();
    setIsDataLoading(true);
    try {
      const monthRange = getCurrentMonthRange();
      const [fetchedAccounts, fetchedTransactions, fetchedBudgets, fetchedGoals, fetchedSummary] = await Promise.all([
        ApiService.getAccounts(),
        ApiService.getTransactions(),
        ApiService.getBudgets(),
        ApiService.getGoals(),
        ApiService.getReportSummary(monthRange),
      ]);

      if (epoch !== requestEpochRef.current) return;

      const totalBalance = fetchedAccounts.reduce((acc, item) => acc + item.balance, 0);
      setAccounts(fetchedAccounts);
      setTransactions(fetchedTransactions);
      setBudgets(fetchedBudgets);
      setGoals(fetchedGoals);
      setNotifications([]);
      setReportSummary(fetchedSummary);
      setMonthlyTrends(deriveMonthlyTrends(fetchedTransactions, totalBalance));
      setSpendingCategories(deriveSpendingCategories(fetchedSummary));
      setDataError(null);
    } catch (err) {
      if (epoch !== requestEpochRef.current) return;
      if (err instanceof ApiError && err.status === 401) {
        ApiService.setToken(null);
        clearFinancialState();
        setCurrentUser(null);
        setAuthView('login');
        return;
      }
      setDataError(err instanceof Error ? err.message : 'Unable to load your financial data.');
    } finally {
      if (epoch === requestEpochRef.current) {
        setIsDataLoading(false);
      }
    }
  };

  // Restore authenticated session on page refresh by validating stored JWT with backend
  useEffect(() => {
    const token = ApiService.getToken();
    if (!token) {
      setIsAuthChecking(false);
      return;
    }

    let cancelled = false;
    ApiService.getCurrentUser()
      .then((authUser) => {
        if (cancelled) return;
        const user: User = {
          id: authUser.id,
          name: authUser.fullName,
          email: authUser.email,
          role: authUser.role,
          phone: authUser.phone,
          joinedDate: 'Active Session'
        };
        setCurrentUser(user);
        setAuthView('app');
        setActiveTab(authUser.role === 'ADMIN' ? 'admin' : 'overview');
        void loadFinancialDataForUser(user);
      })
      .catch(() => {
        if (cancelled) return;
        ApiService.setToken(null);
        clearFinancialState();
        setCurrentUser(null);
        setAuthView('login');
      })
      .finally(() => {
        if (!cancelled) setIsAuthChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Handlers
  const handleLogin = async (email: string, password: string) => {
    const res = await ApiService.login(email, password);
    const user: User = {
      id: res.userId,
      name: res.fullName,
      email: res.email,
      role: res.role,
      joinedDate: 'Active Session'
    };
    setCurrentUser(user);
    setAuthView('app');
    setActiveTab(res.role === 'ADMIN' ? 'admin' : 'overview');
    await loadFinancialDataForUser(user);
  };

  const handleRegister = async (fullName: string, email: string, password: string) => {
    const res = await ApiService.register(fullName, email, password);
    const user: User = {
      id: res.userId,
      name: res.fullName,
      email: res.email,
      role: res.role,
      joinedDate: 'Just Joined'
    };
    setCurrentUser(user);
    setAuthView('app');
    setActiveTab('overview');
    await loadFinancialDataForUser(user);
  };

  const handleLogout = async () => {
    requestEpochRef.current += 1;
    await ApiService.logout();
    clearFinancialState();
    setCurrentUser(null);
    setAuthView('login');
  };

  const handleApiFailure = (err: unknown, fallbackMessage: string, epoch: number) => {
    if (epoch !== requestEpochRef.current) return;
    if (err instanceof ApiError && err.status === 401) {
      ApiService.setToken(null);
      clearFinancialState();
      setCurrentUser(null);
      setAuthView('login');
      return;
    }
    setDataError(err instanceof Error ? err.message : fallbackMessage);
  };

  const refreshUserPortfolio = async (epoch: number) => {
    const monthRange = getCurrentMonthRange();
    const [fetchedAccounts, fetchedTransactions, fetchedBudgets, fetchedSummary] = await Promise.all([
      ApiService.getAccounts(),
      ApiService.getTransactions(),
      ApiService.getBudgets(),
      ApiService.getReportSummary(monthRange),
    ]);
    if (epoch !== requestEpochRef.current) return;

    const totalBalance = fetchedAccounts.reduce((acc, item) => acc + item.balance, 0);
    setAccounts(fetchedAccounts);
    setTransactions(fetchedTransactions);
    setBudgets(fetchedBudgets);
    setReportSummary(fetchedSummary);
    setMonthlyTrends(deriveMonthlyTrends(fetchedTransactions, totalBalance));
    setSpendingCategories(deriveSpendingCategories(fetchedSummary));
  };

  // Transaction CRUD
  const handleAddTransaction = async (newTxData: Omit<Transaction, 'id' | 'status' | 'isImported'>) => {
    if (currentUser?.role === 'ADMIN') {
      const createdTx: Transaction = {
        ...newTxData,
        id: `tx_${Date.now()}`,
        status: 'MANUAL',
        isImported: false
      };

      setTransactions(prev => [createdTx, ...prev]);

      setAccounts(prev => prev.map(acc => {
        if (acc.name === newTxData.account) {
          const delta = newTxData.type === 'INCOME' ? newTxData.amount : -newTxData.amount;
          return { ...acc, balance: acc.balance + delta };
        }
        return acc;
      }));

      const newNotif: NotificationItem = {
        id: `notif_${Date.now()}`,
        title: 'Transaction Logged',
        message: `${newTxData.type === 'INCOME' ? '+' : '-'}₹${newTxData.amount.toLocaleString('en-IN')} for "${newTxData.description}" added to ledger.`,
        timestamp: 'Just now',
        type: 'INFO',
        read: false
      };
      setNotifications(prev => [newNotif, ...prev]);
      return;
    }

    if (currentUser?.role !== 'USER') return;
    if (isMutationRef.current) {
      throw new Error('Another operation is already in progress. Please wait.');
    }
    const epoch = requestEpochRef.current;
    isMutationRef.current = true;
    setDataError(null);

    try {
      const ownedAccount = accounts.find(a => a.id === newTxData.account || a.name === newTxData.account);
      await ApiService.createTransaction({
        description: newTxData.description,
        merchant: newTxData.merchant,
        amount: newTxData.amount,
        type: newTxData.type,
        category: newTxData.category,
        account: ownedAccount ? ownedAccount.name : newTxData.account,
        accountId: ownedAccount?.id,
        paymentMethod: newTxData.paymentMethod,
        notes: newTxData.notes,
      });

      await refreshUserPortfolio(epoch);
      if (epoch !== requestEpochRef.current) return;

      const newNotif: NotificationItem = {
        id: `notif_${Date.now()}`,
        title: 'Transaction Logged',
        message: `${newTxData.type === 'INCOME' ? '+' : '-'}₹${newTxData.amount.toLocaleString('en-IN')} for "${newTxData.description}" added to ledger.`,
        timestamp: 'Just now',
        type: 'INFO',
        read: false
      };
      setNotifications(prev => [newNotif, ...prev]);
    } catch (err) {
      handleApiFailure(err, 'Failed to create transaction.', epoch);
    } finally {
      isMutationRef.current = false;
    }
  };

  const handleEditTransaction = async (updatedTx: Transaction) => {
    if (currentUser?.role === 'ADMIN') {
      setTransactions(prev => prev.map(t => t.id === updatedTx.id ? updatedTx : t));
      const editNotif: NotificationItem = {
        id: `notif_${Date.now()}`,
        title: 'Transaction Updated',
        message: `Record "${updatedTx.description}" revised in ledger.`,
        timestamp: 'Just now',
        type: 'INFO',
        read: false
      };
      setNotifications(prev => [editNotif, ...prev]);
      return;
    }

    if (currentUser?.role !== 'USER') return;
    if (isMutationRef.current) {
      throw new Error('Another operation is already in progress. Please wait.');
    }
    const epoch = requestEpochRef.current;
    isMutationRef.current = true;
    setDataError(null);

    try {
      const ownedAccount = accounts.find(a => a.id === updatedTx.account || a.name === updatedTx.account);
      await ApiService.updateTransaction(updatedTx.id, {
        description: updatedTx.description,
        merchant: updatedTx.merchant,
        amount: updatedTx.amount,
        type: updatedTx.type,
        category: updatedTx.category,
        account: ownedAccount ? ownedAccount.name : updatedTx.account,
        accountId: ownedAccount?.id,
        paymentMethod: updatedTx.paymentMethod,
        notes: updatedTx.notes,
      });

      await refreshUserPortfolio(epoch);
      if (epoch !== requestEpochRef.current) return;

      const editNotif: NotificationItem = {
        id: `notif_${Date.now()}`,
        title: 'Transaction Updated',
        message: `Record "${updatedTx.description}" revised in ledger.`,
        timestamp: 'Just now',
        type: 'INFO',
        read: false
      };
      setNotifications(prev => [editNotif, ...prev]);
    } catch (err) {
      handleApiFailure(err, 'Failed to update transaction.', epoch);
    } finally {
      isMutationRef.current = false;
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (currentUser?.role === 'ADMIN') {
      const txToDelete = transactions.find(t => t.id === id);
      setTransactions(prev => prev.filter(t => t.id !== id));
      if (txToDelete) {
        const deleteNotif: NotificationItem = {
          id: `notif_${Date.now()}`,
          title: 'Transaction Removed',
          message: `Ledger entry "${txToDelete.description}" was deleted.`,
          timestamp: 'Just now',
          type: 'WARNING',
          read: false
        };
        setNotifications(prev => [deleteNotif, ...prev]);
      }
      return;
    }

    if (currentUser?.role !== 'USER') return;
    if (isMutationRef.current) {
      throw new Error('Another operation is already in progress. Please wait.');
    }
    const epoch = requestEpochRef.current;
    isMutationRef.current = true;
    setDataError(null);
    const txToDelete = transactions.find(t => t.id === id);

    try {
      await ApiService.deleteTransaction(id);
      await refreshUserPortfolio(epoch);
      if (epoch !== requestEpochRef.current) return;

      if (txToDelete) {
        const deleteNotif: NotificationItem = {
          id: `notif_${Date.now()}`,
          title: 'Transaction Removed',
          message: `Ledger entry "${txToDelete.description}" was deleted.`,
          timestamp: 'Just now',
          type: 'WARNING',
          read: false
        };
        setNotifications(prev => [deleteNotif, ...prev]);
      }
    } catch (err) {
      handleApiFailure(err, 'Failed to delete transaction.', epoch);
    } finally {
      isMutationRef.current = false;
    }
  };

  // Budget & Goal Handlers
  const handleUpdateBudget = async (updated: BudgetCategory) => {
    if (currentUser?.role === 'ADMIN') {
      setBudgets(prev => prev.map(b => b.id === updated.id ? updated : b));
      const notif: NotificationItem = {
        id: `notif_${Date.now()}`,
        title: 'Budget Limit Adjusted',
        message: `Ceiling for ${updated.name} set to ₹${updated.allocated.toLocaleString('en-IN')}.`,
        timestamp: 'Just now',
        type: 'SUCCESS',
        read: false
      };
      setNotifications(prev => [notif, ...prev]);
      return;
    }

    if (currentUser?.role !== 'USER') return;
    if (isMutationRef.current) {
      throw new Error('Another operation is already in progress. Please wait.');
    }
    const epoch = requestEpochRef.current;
    isMutationRef.current = true;
    setDataError(null);

    try {
      const savedBudget = await ApiService.createOrUpdateBudget({
        categoryName: updated.name,
        allocatedAmount: updated.allocated,
      });
      if (epoch !== requestEpochRef.current) return;

      setBudgets(prev => {
        const exists = prev.some(b => b.id === savedBudget.id || b.name === savedBudget.name);
        return exists
          ? prev.map(b => (b.id === savedBudget.id || b.name === savedBudget.name) ? savedBudget : b)
          : [savedBudget, ...prev];
      });

      const notif: NotificationItem = {
        id: `notif_${Date.now()}`,
        title: 'Budget Limit Adjusted',
        message: `Ceiling for ${savedBudget.name} set to ₹${savedBudget.allocated.toLocaleString('en-IN')}.`,
        timestamp: 'Just now',
        type: 'SUCCESS',
        read: false
      };
      setNotifications(prev => [notif, ...prev]);
    } catch (err) {
      handleApiFailure(err, 'Failed to update budget.', epoch);
    } finally {
      isMutationRef.current = false;
    }
  };

  const handleDeleteBudget = async (id: string) => {
    if (currentUser?.role === 'ADMIN') {
      setBudgets(prev => prev.filter(b => b.id !== id));
      return;
    }

    if (currentUser?.role !== 'USER') return;
    if (isMutationRef.current) {
      throw new Error('Another operation is already in progress. Please wait.');
    }
    const epoch = requestEpochRef.current;
    isMutationRef.current = true;
    setDataError(null);

    try {
      await ApiService.deleteBudget(id);
      if (epoch !== requestEpochRef.current) return;
      setBudgets(prev => prev.filter(b => b.id !== id));
    } catch (err) {
      handleApiFailure(err, 'Failed to delete budget.', epoch);
    } finally {
      isMutationRef.current = false;
    }
  };

  const handleAddGoal = async (goal: SavingsGoal) => {
    if (currentUser?.role === 'ADMIN') {
      setGoals(prev => [goal, ...prev]);
      const notif: NotificationItem = {
        id: `notif_${Date.now()}`,
        title: 'Savings Goal Created',
        message: `New goal "${goal.title}" target ₹${goal.targetAmount.toLocaleString('en-IN')} registered.`,
        timestamp: 'Just now',
        type: 'SUCCESS',
        read: false
      };
      setNotifications(prev => [notif, ...prev]);
      return;
    }

    if (currentUser?.role !== 'USER') return;
    if (isMutationRef.current) {
      throw new Error('Another operation is already in progress. Please wait.');
    }
    const epoch = requestEpochRef.current;
    isMutationRef.current = true;
    setDataError(null);

    try {
      const createdGoal = await ApiService.createGoal({
        title: goal.title,
        targetAmount: goal.targetAmount,
        currentAmount: goal.currentAmount,
        deadline: goal.deadline,
        category: goal.category,
      });
      if (epoch !== requestEpochRef.current) return;

      setGoals(prev => [createdGoal, ...prev]);
      const notif: NotificationItem = {
        id: `notif_${Date.now()}`,
        title: 'Savings Goal Created',
        message: `New goal "${createdGoal.title}" target ₹${createdGoal.targetAmount.toLocaleString('en-IN')} registered.`,
        timestamp: 'Just now',
        type: 'SUCCESS',
        read: false
      };
      setNotifications(prev => [notif, ...prev]);
    } catch (err) {
      handleApiFailure(err, 'Failed to create savings goal.', epoch);
    } finally {
      isMutationRef.current = false;
    }
  };

  const handleContributeGoal = async (id: string, amount: number) => {
    if (currentUser?.role === 'ADMIN') {
      setGoals(prev => prev.map(g => g.id === id ? { ...g, currentAmount: Math.min(g.targetAmount, g.currentAmount + amount) } : g));
      return;
    }

    if (currentUser?.role !== 'USER') return;
    if (isMutationRef.current) {
      throw new Error('Another operation is already in progress. Please wait.');
    }
    const epoch = requestEpochRef.current;
    isMutationRef.current = true;
    setDataError(null);

    try {
      const updatedGoal = await ApiService.contributeToGoal(id, amount);
      if (epoch !== requestEpochRef.current) return;
      setGoals(prev => prev.map(g => g.id === updatedGoal.id ? updatedGoal : g));
    } catch (err) {
      handleApiFailure(err, 'Failed to contribute to savings goal.', epoch);
      throw err;
    } finally {
      isMutationRef.current = false;
    }
  };

  const handleDeleteGoal = async (id: string) => {
    if (currentUser?.role === 'ADMIN') {
      setGoals(prev => prev.filter(g => g.id !== id));
      return;
    }

    if (currentUser?.role !== 'USER') return;
    if (isMutationRef.current) {
      throw new Error('Another operation is already in progress. Please wait.');
    }
    const epoch = requestEpochRef.current;
    isMutationRef.current = true;
    setDataError(null);

    try {
      await ApiService.deleteGoal(id);
      if (epoch !== requestEpochRef.current) return;
      setGoals(prev => prev.filter(g => g.id !== id));
    } catch (err) {
      handleApiFailure(err, 'Failed to delete savings goal.', epoch);
    } finally {
      isMutationRef.current = false;
    }
  };

  const handleCreateAccount = async (request: CreateAccountRequest) => {
    if (currentUser?.role === 'ADMIN') {
      const digits = request.accountNumber.replace(/\D/g, '');
      const last4 = digits.length >= 4 ? digits.slice(-4) : request.accountNumber.slice(-4).padStart(4, '0');
      const demoAccount: FinancialAccount = {
        id: `acc_demo_${Date.now()}`,
        name: request.name,
        bankName: request.bankName,
        accountNumberMasked: `•••• ${last4}`,
        accountType: request.accountType,
        balance: request.balance,
        lastSynced: 'Just now',
        syncStatus: 'SYNCED',
        isMock: true,
      };
      setAccounts(prev => [demoAccount, ...prev]);
      return;
    }

    if (currentUser?.role !== 'USER') return;
    if (isMutationRef.current) {
      throw new Error('Another operation is already in progress. Please wait.');
    }
    const epoch = requestEpochRef.current;
    isMutationRef.current = true;
    setDataError(null);

    try {
      const created = await ApiService.createAccount(request);
      if (epoch !== requestEpochRef.current) return;
      setAccounts(prev => [created, ...prev]);
    } catch (err) {
      handleApiFailure(err, 'Failed to create account.', epoch);
      throw err;
    } finally {
      isMutationRef.current = false;
    }
  };

  const handleDeleteAccount = async (id: string) => {
    if (currentUser?.role === 'ADMIN') {
      setAccounts(prev => prev.filter(a => a.id !== id));
      return;
    }

    if (currentUser?.role !== 'USER') return;
    if (isMutationRef.current) {
      throw new Error('Another operation is already in progress. Please wait.');
    }
    const epoch = requestEpochRef.current;
    isMutationRef.current = true;
    setDataError(null);

    try {
      await ApiService.deleteAccount(id);
      if (epoch !== requestEpochRef.current) return;
      await refreshUserPortfolio(epoch);
    } catch (err) {
      handleApiFailure(err, 'Failed to delete account.', epoch);
      throw err;
    } finally {
      isMutationRef.current = false;
    }
  };

  // Bank Sync
  const handleSyncAllAccounts = async () => {
    if (currentUser?.role === 'ADMIN') {
      setAccounts(prev => prev.map(acc => ({
        ...acc,
        lastSynced: 'Just now',
        syncStatus: 'SYNCED'
      })));

      const syncNotif: NotificationItem = {
        id: `notif_${Date.now()}`,
        title: 'Mock Bank Synchronization Completed',
        message: 'All accounts successfully refreshed with encrypted sandbox feed.',
        timestamp: 'Just now',
        type: 'SUCCESS',
        read: false
      };
      setNotifications(prev => [syncNotif, ...prev]);
      return;
    }

    if (currentUser?.role !== 'USER') return;
    if (isMutationRef.current) {
      throw new Error('Another operation is already in progress. Please wait.');
    }
    if (accounts.length === 0) {
      throw new Error('No accounts available to refresh.');
    }
    const epoch = requestEpochRef.current;
    isMutationRef.current = true;
    setDataError(null);

    try {
      const synced = await Promise.all(accounts.map(acc => ApiService.syncAccount(acc.id)));
      if (epoch !== requestEpochRef.current) return;

      setAccounts(synced);
      const syncNotif: NotificationItem = {
        id: `notif_${Date.now()}`,
        title: 'Account Refresh Completed',
        message: 'Stored account sync timestamps updated.',
        timestamp: 'Just now',
        type: 'SUCCESS',
        read: false
      };
      setNotifications(prev => [syncNotif, ...prev]);
    } catch (err) {
      handleApiFailure(err, 'Failed to refresh accounts.', epoch);
      throw err;
    } finally {
      isMutationRef.current = false;
    }
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Background Neon Waves matching Image 2 reference */}
      <div className="liquid-wave-bg">
        <svg viewBox="0 0 1440 800" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path 
            d="M-100 250 C 300 100, 600 450, 1100 200 C 1300 100, 1500 280, 1700 220" 
            stroke="url(#neonStreakMagenta)" 
            strokeWidth="2.5" 
            strokeOpacity="0.75"
          />
          <path 
            d="M-80 500 C 350 680, 750 350, 1200 550 C 1450 650, 1600 450, 1800 500" 
            stroke="url(#neonStreakCyan)" 
            strokeWidth="2" 
            strokeOpacity="0.55"
          />
          <defs>
            <linearGradient id="neonStreakMagenta" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#d9b99b" stopOpacity="0.1" />
              <stop offset="40%" stopColor="#E85D2F" stopOpacity="0.5" />
              <stop offset="70%" stopColor="var(--brand-red)" stopOpacity="0.4" />
              <stop offset="100%" stopColor="var(--brand-red)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="neonStreakCyan" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--brand-red)" stopOpacity="0" />
              <stop offset="50%" stopColor="#E85D2F" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#d9b99b" stopOpacity="0.1" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Top Navbar (Hidden on Login and Register screens) */}
      {authView === 'app' && (
        <Navbar
          currentUser={currentUser}
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            if (authView !== 'app') setAuthView('app');
          }}
          onOpenAddTx={() => setAddTxOpen(true)}
          onOpenBankSync={() => setBankSyncOpen(true)}
          onOpenNotifications={() => setNotifsOpen(true)}
          onOpenArthAI={() => setArthAIWidgetOpen(true)}
          unreadNotifsCount={unreadCount}
          onNavigateAuth={(v) => {
            if (v) setAuthView(v);
          }}
          onLogout={handleLogout}
        />
      )}

      {/* Main Content Area */}
      <main style={{
        flex: 1,
        width: '100%',
        maxWidth: '1440px',
        margin: '0 auto',
        padding: '0 1rem 3rem',
        position: 'relative',
        zIndex: 10
      }}>
        {isAuthChecking ? (
          <div style={{
            minHeight: '85vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-secondary)',
            fontSize: '0.9rem'
          }}>
            Verifying session...
          </div>
        ) : authView === 'login' ? (
          <LoginPage
            onLogin={handleLogin}
            onNavigateRegister={() => setAuthView('register')}
          />
        ) : authView === 'register' ? (
          <RegisterPage
            onRegisterSuccess={handleRegister}
            onNavigateLogin={() => setAuthView('login')}
          />
        ) : (
          <div style={{
            display: 'flex',
            gap: '1.5rem',
            alignItems: 'flex-start',
            width: '100%'
          }}>
            {/* Left Sidebar (visible on non-admin screens) */}
            {activeTab !== 'admin' && (
              <Sidebar
                activeSection={activeSidebarSection}
                setActiveSection={setActiveSidebarSection}
                accounts={accounts}
                onOpenBankSync={() => setBankSyncOpen(true)}
                onOpenArthAI={() => setActiveTab('arth-ai')}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            )}

            {/* Dynamic Page Router */}
            <div style={{ flex: 1, minWidth: 0 }}>
              {dataError && (
                <div style={{
                  marginBottom: '1rem',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.35)',
                  color: '#f87171',
                  fontSize: '0.84rem'
                }}>
                  {dataError}
                </div>
              )}
              {isDataLoading && activeTab === 'overview' && (
                <div style={{
                  marginBottom: '1rem',
                  fontSize: '0.84rem',
                  color: 'var(--text-secondary)'
                }}>
                  Loading your financial records...
                </div>
              )}
              {activeTab === 'overview' && (
                <DashboardPage
                  accounts={accounts}
                  transactions={transactions}
                  monthlyTrends={monthlyTrends}
                  spendingCategories={spendingCategories}
                  budgets={budgets}
                  monthlyIncome={monthlyIncome}
                  monthlyExpenses={monthlyExpenses}
                  onOpenAddTx={() => setAddTxOpen(true)}
                  onOpenBankSync={() => setBankSyncOpen(true)}
                  onOpenArthAI={(query) => {
                    setAiInitialQuery(query);
                    setActiveTab('arth-ai');
                  }}
                />
              )}

              {activeTab === 'transactions' && (
                <TransactionsPage
                  transactions={transactions}
                  accounts={accounts}
                  onAddTransaction={() => setAddTxOpen(true)}
                  onDeleteTransaction={handleDeleteTransaction}
                  onEditTransaction={(tx) => setEditingTx(tx)}
                  onOpenBankSync={() => setBankSyncOpen(true)}
                />
              )}

              {activeTab === 'budgets' && (
                <BudgetsPage
                  budgets={budgets}
                  goals={goals}
                  isAdmin={isAdminUser}
                  onUpdateBudget={handleUpdateBudget}
                  onDeleteBudget={handleDeleteBudget}
                  onAddGoal={handleAddGoal}
                  onContributeGoal={handleContributeGoal}
                  onDeleteGoal={handleDeleteGoal}
                  onOpenArthAI={() => setActiveTab('arth-ai')}
                  activeSection={activeSidebarSection}
                  onSelectSection={setActiveSidebarSection}
                />
              )}

              {activeTab === 'investments' && (
                <InvestmentsPage isAdmin={isAdminUser} />
              )}

              {activeTab === 'reports' && (
                <ReportsPage
                  transactions={transactions}
                  accounts={accounts}
                />
              )}

              {activeTab === 'arth-ai' && (
                <ArthAIPage
                  transactions={transactions}
                  accounts={accounts}
                  initialQuery={aiInitialQuery}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsPage
                  currentUser={currentUser}
                  accounts={accounts}
                  onOpenBankSync={() => setBankSyncOpen(true)}
                  onDeleteAccount={handleDeleteAccount}
                  onCreateAccount={handleCreateAccount}
                />
              )}

              {activeTab === 'admin' && (
                <AdminDashboardPage />
              )}
            </div>
          </div>
        )}
      </main>

      {/* Modals & Slide-out Drawers */}
      <AddTransactionModal
        isOpen={addTxOpen}
        onClose={() => setAddTxOpen(false)}
        onAddTransaction={handleAddTransaction}
        accounts={accounts.map(a => a.name)}
      />

      <EditTransactionModal
        isOpen={editingTx !== null}
        onClose={() => setEditingTx(null)}
        transaction={editingTx}
        onSave={handleEditTransaction}
        accounts={accounts.map(a => a.name)}
      />

      <BankSyncModal
        isOpen={bankSyncOpen}
        onClose={() => setBankSyncOpen(false)}
        accounts={accounts}
        onSyncAll={handleSyncAllAccounts}
      />

      <NotificationsDrawer
        isOpen={notifsOpen}
        onClose={() => setNotifsOpen(false)}
        notifications={notifications}
        onMarkAllRead={handleMarkAllNotificationsRead}
      />

      <ArthAIQuickWidget
        isOpen={arthAIWidgetOpen}
        onClose={() => setArthAIWidgetOpen(false)}
        monthlyExpenses={monthlyExpenses}
        monthlyIncome={monthlyIncome}
        topCategory={topCategory}
      />

      {/* Floating Arth AI Trigger in Bottom Right (When not already on Arth AI page) */}
      {authView === 'app' && activeTab !== 'arth-ai' && (
        <button
          onClick={() => setArthAIWidgetOpen(true)}
          title="Ask Arth AI"
          className="ai-fab"
          style={{
            position: 'fixed',
            bottom: '1.75rem',
            right: '1.75rem',
            zIndex: 30,
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            padding: '0.75rem 1.35rem',
            borderRadius: 'var(--radius-pill)',
            background: 'linear-gradient(135deg, #C1121F 0%, #E63946 100%)',
            border: 'none',
            color: '#FFFFFF',
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            fontSize: '0.88rem',
            cursor: 'pointer',
            boxShadow: '0 8px 28px rgba(193, 18, 31, 0.45)',
            transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
            e.currentTarget.style.boxShadow = '0 12px 36px rgba(193, 18, 31, 0.55)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
            e.currentTarget.style.boxShadow = '0 8px 28px rgba(193, 18, 31, 0.45)';
          }}
        >
          <div style={{
            width: '22px',
            height: '22px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '13px'
          }}>
            ✨
          </div>
          <span>Arth AI</span>
        </button>
      )}
    </div>
  );
};

export default App;
