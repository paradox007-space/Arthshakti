import React, { useState } from 'react';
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
  MOCK_CURRENT_USER,
  MOCK_ADMIN_USER,
  MOCK_ACCOUNTS,
  MOCK_TRANSACTIONS,
  MOCK_MONTHLY_TRENDS,
  MOCK_SPENDING_CATEGORIES,
  MOCK_BUDGETS,
  MOCK_GOALS,
  MOCK_NOTIFICATIONS
} from './mock/mockData';
import type { 
  User, UserRole, Transaction, FinancialAccount, 
  BudgetCategory, SavingsGoal, NotificationItem 
} from './types';

export const App: React.FC = () => {
  // Authentication & User State (Defaults to login page on load)
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authView, setAuthView] = useState<'app' | 'login' | 'register'>('login');

  // Navigation State
  const [activeTab, setActiveTab] = useState('overview');
  const [activeSidebarSection, setActiveSidebarSection] = useState('overview');

  // Financial Data State
  const [accounts, setAccounts] = useState<FinancialAccount[]>(MOCK_ACCOUNTS);
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
  const [budgets, setBudgets] = useState<BudgetCategory[]>(MOCK_BUDGETS);
  const [goals, setGoals] = useState<SavingsGoal[]>(MOCK_GOALS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS);

  const monthlyTrends = MOCK_MONTHLY_TRENDS;
  const spendingCategories = MOCK_SPENDING_CATEGORIES;

  // Modals State
  const [addTxOpen, setAddTxOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [bankSyncOpen, setBankSyncOpen] = useState(false);
  const [notifsOpen, setNotifsOpen] = useState(false);
  const [arthAIWidgetOpen, setArthAIWidgetOpen] = useState(false);
  const [aiInitialQuery, setAiInitialQuery] = useState<string | undefined>(undefined);

  // Computed Values
  const monthlyExpenses = 68211.00;
  const monthlyIncome = 125000.00;
  const topCategory = { name: 'Food & Dining', amount: 24500, percent: 60 };

  // Handlers
  const handleLogin = (role: UserRole) => {
    setCurrentUser(role === 'ADMIN' ? MOCK_ADMIN_USER : MOCK_CURRENT_USER);
    setAuthView('app');
    if (role === 'ADMIN') setActiveTab('admin');
    else setActiveTab('overview');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthView('login');
  };

  const handleSwitchUserRole = (role: UserRole) => {
    if (role === 'ADMIN') {
      setCurrentUser(MOCK_ADMIN_USER);
      setActiveTab('admin');
    } else {
      setCurrentUser(MOCK_CURRENT_USER);
      setActiveTab('overview');
    }
  };

  // Transaction CRUD
  const handleAddTransaction = (newTxData: Omit<Transaction, 'id' | 'status' | 'isImported'>) => {
    const createdTx: Transaction = {
      ...newTxData,
      id: `tx_${Date.now()}`,
      status: 'MANUAL',
      isImported: false
    };

    setTransactions(prev => [createdTx, ...prev]);

    // Update account balance
    setAccounts(prev => prev.map(acc => {
      if (acc.name === newTxData.account) {
        const delta = newTxData.type === 'INCOME' ? newTxData.amount : -newTxData.amount;
        return { ...acc, balance: acc.balance + delta };
      }
      return acc;
    }));

    // In-app notification
    const newNotif: NotificationItem = {
      id: `notif_${Date.now()}`,
      title: 'Transaction Logged',
      message: `${newTxData.type === 'INCOME' ? '+' : '-'}₹${newTxData.amount.toLocaleString('en-IN')} for "${newTxData.description}" added to ledger.`,
      timestamp: 'Just now',
      type: 'INFO',
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleEditTransaction = (updatedTx: Transaction) => {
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
  };

  const handleDeleteTransaction = (id: string) => {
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
  };

  // Budget & Goal Handlers
  const handleUpdateBudget = (updated: BudgetCategory) => {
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
  };

  const handleAddGoal = (goal: SavingsGoal) => {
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
  };

  // Bank Sync
  const handleSyncAllAccounts = () => {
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
          onSwitchUserRole={handleSwitchUserRole}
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
        {authView === 'login' ? (
          <LoginPage
            onLogin={handleLogin}
            onNavigateRegister={() => setAuthView('register')}
          />
        ) : authView === 'register' ? (
          <RegisterPage
            onRegisterSuccess={handleLogin}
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
              {activeTab === 'overview' && (
                <DashboardPage
                  accounts={accounts}
                  transactions={transactions}
                  monthlyTrends={monthlyTrends}
                  spendingCategories={spendingCategories}
                  budgets={budgets}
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
                  onUpdateBudget={handleUpdateBudget}
                  onAddGoal={handleAddGoal}
                  onOpenArthAI={() => setActiveTab('arth-ai')}
                  activeSection={activeSidebarSection}
                  onSelectSection={setActiveSidebarSection}
                />
              )}

              {activeTab === 'investments' && (
                <InvestmentsPage />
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
