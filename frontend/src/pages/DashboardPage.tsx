import React, { useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, BarChart, Bar 
} from 'recharts';
import { 
  TrendingUp, ArrowUpRight, ArrowDownRight, 
  Plus, ChevronRight, Search, RefreshCw, CreditCard
} from 'lucide-react';
import type { 
  Transaction, FinancialAccount, MonthlyTrend, 
  BudgetCategory 
} from '../types';
import { AiDecisionAdvisor } from '../components/common/AiDecisionAdvisor';

interface DashboardPageProps {
  accounts: FinancialAccount[];
  transactions: Transaction[];
  monthlyTrends: MonthlyTrend[];
  spendingCategories: { name: string; value: number; color: string; percent: number }[];
  budgets: BudgetCategory[];
  monthlyIncome: number;
  monthlyExpenses: number;
  onOpenAddTx: () => void;
  onOpenBankSync: () => void;
  onOpenArthAI: (query?: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  accounts,
  transactions,
  monthlyTrends,
  spendingCategories,
  budgets,
  monthlyIncome,
  monthlyExpenses,
  onOpenAddTx,
  onOpenBankSync,
  onOpenArthAI
}) => {
  const [timeRange, setTimeRange] = useState<'1M' | '6M' | '1Y' | 'ALL'>('1Y');
  const [txFilter, setTxFilter] = useState<'ALL' | 'EXPENSE' | 'INCOME' | 'IMPORTED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Calculations
  const totalBalance = accounts.reduce((acc, curr) => acc + curr.balance, 0);
  const netSavings = monthlyIncome - monthlyExpenses;
  const savingsRate = monthlyIncome > 0 ? ((netSavings / monthlyIncome) * 100).toFixed(1) : '0.0';
  const totalBudgetAllocated = budgets.reduce((acc, b) => acc + b.allocated, 0);
  const budgetUtilization = totalBudgetAllocated > 0 ? Math.round((monthlyExpenses / totalBudgetAllocated) * 100) : 0;

  // Filter transactions
  const filteredTransactions = transactions.filter(tx => {
    if (txFilter === 'EXPENSE' && tx.type !== 'EXPENSE') return false;
    if (txFilter === 'INCOME' && tx.type !== 'INCOME') return false;
    if (txFilter === 'IMPORTED' && !tx.isImported) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        tx.description.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        tx.account.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>
      {/* 1. HERO CARD: Total Balance & Balance Over Time Area Spline Chart (Matching reference theme) */}
      <section className="card-red" style={{
        padding: '2rem 2.2rem',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #4A0E0E 0%, #7A1D1D 35%, #B83A1B 75%, #D85A2A 100%)',
        boxShadow: '0 12px 36px rgba(193, 18, 31, 0.35)',
        borderRadius: 'var(--radius-xl)',
        color: '#FFFFFF'
      }}>
        {/* Ambient glow in top-right */}
        <div style={{
          position: 'absolute',
          top: '-40px',
          right: '-40px',
          width: '320px',
          height: '320px',
          background: 'radial-gradient(circle, rgba(232, 93, 47, 0.35) 0%, transparent 70%)',
          filter: 'blur(50px)',
          pointerEvents: 'none'
        }} />

        {/* Hero Header: Title, Amount, MoM tag & Time Filters */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', position: 'relative', zIndex: 1 }}>
          <div>
            <div style={{ fontSize: '0.86rem', color: 'rgba(255, 255, 255, 0.75)', fontWeight: 600, letterSpacing: '0.02em', textTransform: 'uppercase' }}>
              Total Tracked Balance
            </div>
            <div style={{
              fontSize: '2.8rem',
              fontWeight: 800,
              color: '#FFFFFF',
              letterSpacing: '-0.03em',
              fontFamily: 'var(--font-display)',
              margin: '0.2rem 0 0.4rem',
              display: 'flex',
              alignItems: 'baseline',
              gap: '0.25rem'
            }}>
              <span>₹{totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                fontSize: '0.84rem',
                fontWeight: 600,
                color: '#FFFFFF',
                background: 'rgba(255, 255, 255, 0.18)',
                padding: '0.2rem 0.65rem',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid rgba(255, 255, 255, 0.28)'
              }}>
                <ArrowUpRight size={14} /> +₹12,345.67 (+8.4%)
              </span>
              <span style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.75)' }}>
                since last month
              </span>
            </div>
          </div>

          {/* Time Filter Capsule & Quick Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{
              display: 'flex',
              background: 'rgba(0, 0, 0, 0.25)',
              padding: '0.25rem',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid rgba(255, 255, 255, 0.15)'
            }}>
              {(['1M', '6M', '1Y', 'ALL'] as const).map(range => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  style={{
                    padding: '0.35rem 0.85rem',
                    borderRadius: 'var(--radius-pill)',
                    border: 'none',
                    background: timeRange === range ? 'rgba(255, 255, 255, 0.22)' : 'transparent',
                    color: timeRange === range ? '#FFFFFF' : 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {range}
                </button>
              ))}
            </div>

            <button 
              onClick={onOpenAddTx}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.82rem',
                padding: '0.5rem 1.1rem',
                background: '#FFFFFF',
                color: '#1A1A1A',
                border: 'none',
                borderRadius: 'var(--radius-pill)',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                transition: 'transform 0.15s ease'
              }}
            >
              <Plus size={15} /> Add
            </button>
          </div>
        </div>

        {/* Balance Subtitle & Peak Marker Badge */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', position: 'relative', zIndex: 1 }}>
          <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'rgba(255, 255, 255, 0.85)' }}>
            Balance Over Time
          </span>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: 'rgba(255, 255, 255, 0.15)',
            border: '1px solid rgba(255, 255, 255, 0.28)',
            color: '#FFFFFF',
            padding: '0.2rem 0.65rem',
            borderRadius: 'var(--radius-pill)',
            fontSize: '0.78rem',
            fontWeight: 700,
            fontFamily: 'var(--font-mono)'
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#FFFFFF', boxShadow: '0 0 8px rgba(255, 255, 255, 0.8)' }}></span>
            ₹456.7K (Peak)
          </div>
        </div>

        {/* Spline Area Chart matching Image 2 */}
        <div style={{ width: '100%', height: '240px', position: 'relative', zIndex: 1 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="balanceGlowGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FFFFFF" stopOpacity={0.35} />
                  <stop offset="50%" stopColor="#FFAA40" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#FFFFFF" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="strokeGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="50%" stopColor="#FFD166" />
                  <stop offset="100%" stopColor="#FFFFFF" />
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="month" 
                stroke="rgba(255, 255, 255, 0.3)" 
                tick={{ fill: 'rgba(255, 255, 255, 0.75)', fontSize: 12 }} 
                axisLine={false} 
                tickLine={false} 
              />
              <YAxis 
                stroke="rgba(255, 255, 255, 0.3)" 
                tick={{ fill: 'rgba(255, 255, 255, 0.75)', fontSize: 11 }} 
                axisLine={false} 
                tickLine={false}
                tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as MonthlyTrend;
                    return (
                      <div style={{
                        background: '#FFFFFF',
                        border: '1px solid rgba(0, 0, 0, 0.08)',
                        padding: '0.65rem 0.95rem',
                        borderRadius: 'var(--radius-md)',
                        boxShadow: '0 12px 30px rgba(0, 0, 0, 0.18)'
                      }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '2px' }}>
                          {data.month} 2026
                        </div>
                        <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                          ₹{data.balance.toLocaleString('en-IN')}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#16A34A', marginTop: '2px', fontWeight: 600 }}>
                          Savings: +₹{data.savings.toLocaleString('en-IN')}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area 
                type="monotone" 
                dataKey="balance" 
                stroke="url(#strokeGradient)" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#balanceGlowGradient)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* 2. METRICS ROW: Monthly Income, Expenses, Net Savings, Budget Utilization */}
      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1rem'
      }}>
        {/* Income Card */}
        <div className="glass-panel glass-panel-interactive" style={{ padding: '1.25rem 1.4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Monthly Income</span>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'rgba(16, 185, 129, 0.12)',
              color: '#10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <ArrowDownRight size={17} />
            </div>
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
            ₹{monthlyIncome.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '4px', fontWeight: 600 }}>
            +12.0% MoM (TCS Professional)
          </div>
        </div>

        {/* Expenses Card */}
        <div className="glass-panel glass-panel-interactive" style={{ padding: '1.25rem 1.4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Monthly Expenses</span>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.12)',
              color: '#f87171',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <ArrowUpRight size={17} />
            </div>
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
            ₹{monthlyExpenses.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#E85D2F', marginTop: '4px', fontWeight: 600 }}>
            -4.2% MoM (Reduced discretionary)
          </div>
        </div>

        {/* Savings Card */}
        <div className="glass-panel glass-panel-interactive" style={{ padding: '1.25rem 1.4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Net Savings</span>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'rgba(193, 18, 31, 0.08)',
              color: 'var(--brand-red)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <TrendingUp size={17} />
            </div>
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--brand-red)', fontFamily: 'var(--font-display)' }}>
            ₹{netSavings.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px', fontWeight: 600 }}>
            {savingsRate}% Savings Rate
          </div>
        </div>

        {/* Budget Utilization Card */}
        <div className="glass-panel glass-panel-interactive" style={{ padding: '1.25rem 1.4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Budget Utilization</span>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'rgba(163, 123, 92, 0.12)',
              color: 'var(--brand-red)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <CreditCard size={17} />
            </div>
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
            {budgetUtilization}%
          </div>
          <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '4px', fontWeight: 600 }}>
            ₹{(totalBudgetAllocated - monthlyExpenses).toLocaleString('en-IN')} remaining of ₹{(totalBudgetAllocated / 1000).toFixed(0)}k
          </div>
        </div>
      </section>

      {/* 3. AI FINANCIAL DECISION ADVISOR & SIMULATOR (Surplus, Debt Payoff, SIP Deployment) */}
      <section>
        <AiDecisionAdvisor
          totalBalance={totalBalance}
          monthlyExpenses={monthlyExpenses}
          onOpenArthAI={onOpenArthAI}
        />
      </section>

      {/* 4. BOTTOM ROW ANALYTICS TRIO (Directly modeled on Image 2) */}
      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
        gap: '1.25rem'
      }}>
        {/* Card A: Spending Breakdown (Donut Chart) */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>Spending Breakdown</h4>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Dec 2026</span>
          </div>

          <div style={{ width: '100%', height: '180px', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={spendingCategories}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {spendingCategories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(240, 235, 215, 0.8)" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Amount']}
                  contentStyle={{
                    backgroundColor: 'var(--surface-card)',
                    border: '1px solid var(--border-glass-hover)',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    color: 'var(--text-primary)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Label */}
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
              pointerEvents: 'none'
            }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Total Spent</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                ₹68.2K
              </div>
            </div>
          </div>

          {/* Legend Items matching Image 2 */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.5rem',
            marginTop: '0.75rem',
            borderTop: '1px solid rgba(0, 0, 0, 0.04)',
            paddingTop: '0.75rem'
          }}>
            {spendingCategories.map((cat) => (
              <div key={cat.name} style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.75rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: cat.color }} />
                <span style={{ color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {cat.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Card B: Income vs Expenses (Gradient Bar Chart) */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>Income vs Expenses</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.72rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--brand-red)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--brand-red)' }} /> Income
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#d9b99b' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#d9b99b' }} /> Expenses
              </span>
            </div>
          </div>

          <div style={{ width: '100%', height: '220px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrends.slice(-6)} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--brand-red)" />
                    <stop offset="100%" stopColor="var(--brand-orange)" stopOpacity={0.6} />
                  </linearGradient>
                  <linearGradient id="expenseBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d9b99b" />
                    <stop offset="100%" stopColor="var(--brand-red)" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="month" 
                  stroke="rgba(150, 120, 90, 0.2)" 
                  tick={{ fill: '#64748b', fontSize: 11 }} 
                  axisLine={false} 
                  tickLine={false} 
                />
                <YAxis 
                  stroke="rgba(150, 120, 90, 0.2)" 
                  tick={{ fill: '#64748b', fontSize: 10 }} 
                  axisLine={false} 
                  tickLine={false}
                  tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip 
                  formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, '']}
                  contentStyle={{
                    backgroundColor: 'var(--surface-card)',
                    border: '1px solid var(--border-glass-hover)',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    color: 'var(--text-primary)'
                  }}
                />
                <Bar dataKey="income" fill="url(#incomeBarGrad)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" fill="url(#expenseBarGrad)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card C: Top Categories (Progress bars with glowing gradients matching Image 2) */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>Top Categories</h4>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Budget Load</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', flex: 1, justifyContent: 'center' }}>
            {[
              { label: 'Food & Dining', percent: 60, color: 'linear-gradient(90deg, #E85D2F 0%, var(--brand-red) 100%)', spent: '₹24,500' },
              { label: 'Utilities', percent: 50, color: 'linear-gradient(90deg, #C1121F 0%, #E63946 100%)', spent: '₹12,400' },
              { label: 'Shopping', percent: 60, color: 'linear-gradient(90deg, var(--brand-red) 0%, #E85D2F 100%)', spent: '₹16,800' },
              { label: 'Travel', percent: 40, color: 'linear-gradient(90deg, #E63946 0%, #C1121F 100%)', spent: '₹8,900' }
            ].map(item => (
              <div key={item.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', fontSize: '0.82rem' }}>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{item.label}</span>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{item.spent}</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{item.percent}%</span>
                  </div>
                </div>
                {/* Sleek rounded bar container */}
                <div style={{
                  width: '100%',
                  height: '9px',
                  background: 'rgba(0, 0, 0, 0.06)',
                  borderRadius: '9999px',
                  overflow: 'hidden',
                  position: 'relative'
                }}>
                  <div style={{
                    width: `${item.percent}%`,
                    height: '100%',
                    background: item.color,
                    borderRadius: '9999px',
                    boxShadow: '0 0 10px rgba(193, 18, 31, 0.20)',
                    transition: 'width 0.6s cubic-bezier(0.16, 1, 0.3, 1)'
                  }} />
                </div>
              </div>
            ))}
          </div>

          <div style={{
            marginTop: '1rem',
            paddingTop: '0.75rem',
            borderTop: '1px solid rgba(0, 0, 0, 0.04)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Alert threshold: 85% utilization
            </span>
            <button 
              onClick={() => onOpenArthAI?.()}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--brand-red)',
                fontSize: '0.75rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '2px',
                cursor: 'pointer'
              }}
            >
              Ask Arth AI <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </section>

      {/* 4. RECENT TRANSACTIONS LEDGER (Interactive, Filterable, Indian Merchant Metadata) */}
      <section className="glass-panel" style={{ padding: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>Recent Transactions</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Direct bank-imported feeds with automatic category enrichment
            </p>
          </div>

          {/* Filter Pills, Search Bar & Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="glass-input"
                style={{ paddingLeft: '2.2rem', paddingRight: '0.75rem', paddingTop: '0.35rem', paddingBottom: '0.35rem', fontSize: '0.8rem', width: '180px' }}
              />
            </div>

            <div style={{
              display: 'flex',
              background: 'var(--surface-input)',
              padding: '0.2rem',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid var(--border-light)'
            }}>
              {(['ALL', 'EXPENSE', 'INCOME', 'IMPORTED'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setTxFilter(tab)}
                  style={{
                    padding: '0.35rem 0.8rem',
                    borderRadius: 'var(--radius-pill)',
                    border: 'none',
                    background: txFilter === tab ? '#1A1A1A' : 'transparent',
                    color: txFilter === tab ? '#FFFFFF' : 'var(--text-secondary)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {tab === 'ALL' ? 'All Activity' : tab}
                </button>
              ))}
            </div>

            <button 
              onClick={onOpenBankSync}
              className="btn-glass"
              style={{ fontSize: '0.78rem', padding: '0.45rem 0.85rem' }}
              title="Sync Bank Feeds"
            >
              <RefreshCw size={13} /> Sync
            </button>

            <button 
              onClick={onOpenAddTx}
              className="btn-primary"
              style={{ fontSize: '0.78rem', padding: '0.45rem 1rem' }}
            >
              <Plus size={14} /> Log Transaction
            </button>
          </div>
        </div>

        {/* Transactions Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-light)', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Transaction / Merchant</th>
                <th style={{ padding: '0.75rem 1rem' }}>Category</th>
                <th style={{ padding: '0.75rem 1rem' }}>Account & Method</th>
                <th style={{ padding: '0.75rem 1rem' }}>Date & Time</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Amount (₹)</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Sync Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((tx) => {
                const isIncome = tx.type === 'INCOME';
                return (
                  <tr 
                    key={tx.id}
                    style={{
                      borderBottom: '1px solid var(--border-light)',
                      transition: 'background-color 0.15s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.02)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    {/* Description */}
                    <td style={{ padding: '0.9rem 1rem' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.88rem' }}>
                        {tx.description}
                      </div>
                      {tx.notes && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {tx.notes}
                        </div>
                      )}
                    </td>

                    {/* Category */}
                    <td style={{ padding: '0.9rem 1rem' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '0.2rem 0.6rem',
                        borderRadius: 'var(--radius-pill)',
                        background: 'rgba(0, 0, 0, 0.04)',
                        border: '1px solid var(--border-light)',
                        fontSize: '0.75rem',
                        color: 'var(--text-secondary)'
                      }}>
                        {tx.category}
                      </span>
                    </td>

                    {/* Account & Payment Method */}
                    <td style={{ padding: '0.9rem 1rem' }}>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>{tx.account}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{tx.paymentMethod}</div>
                    </td>

                    {/* Date */}
                    <td style={{ padding: '0.9rem 1rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {tx.date}
                    </td>

                    {/* Amount */}
                    <td style={{ padding: '0.9rem 1rem', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                      <span style={{ color: isIncome ? '#16A34A' : 'var(--text-primary)', fontSize: '0.92rem' }}>
                        {isIncome ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </td>

                    {/* Sync Status Badge */}
                    <td style={{ padding: '0.9rem 1rem', textAlign: 'center' }}>
                      <span className={`badge ${tx.isImported ? 'badge-verified' : 'badge-income'}`}>
                        {tx.isImported ? 'Bank Synced' : 'Manual Entry'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
