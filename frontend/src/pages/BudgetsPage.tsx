import React, { useState, useEffect } from 'react';
import { 
  Plus, Sparkles, PieChart as PieIcon, Edit2, Clock, 
  Target, TrendingUp, LayoutGrid, Wallet
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import type { BudgetCategory, SavingsGoal } from '../types';

interface BudgetsPageProps {
  budgets: BudgetCategory[];
  goals: SavingsGoal[];
  isAdmin?: boolean;
  onUpdateBudget: (budget: BudgetCategory) => void;
  onDeleteBudget?: (id: string) => Promise<void> | void;
  onAddGoal: (goal: SavingsGoal) => void;
  onContributeGoal?: (id: string, amount: number) => Promise<void> | void;
  onDeleteGoal?: (id: string) => Promise<void> | void;
  onOpenArthAI: () => void;
  activeSection?: string;
  onSelectSection?: (section: string) => void;
}

export const BudgetsPage: React.FC<BudgetsPageProps> = ({
  budgets,
  goals,
  isAdmin = false,
  onUpdateBudget,
  onAddGoal,
  onContributeGoal,
  onOpenArthAI,
  activeSection = 'budgets',
  onSelectSection
}) => {
  // View mode: 'budgets' (Indigo theme), 'goals' (Emerald theme), or 'all' (combined)
  const [viewMode, setViewMode] = useState<'budgets' | 'goals' | 'all'>(() => {
    if (activeSection === 'goals') return 'goals';
    return 'budgets';
  });

  // Sync internal view when sidebar switches between 'budgets' and 'goals'
  useEffect(() => {
    if (activeSection === 'goals') {
      setViewMode('goals');
    } else if (activeSection === 'budgets') {
      setViewMode('budgets');
    }
  }, [activeSection]);

  const handleSwitchTab = (tab: 'budgets' | 'goals' | 'all') => {
    setViewMode(tab);
    if (onSelectSection) {
      if (tab === 'goals') onSelectSection('goals');
      else onSelectSection('budgets');
    }
  };

  // Modals
  const [editingBudget, setEditingBudget] = useState<BudgetCategory | null>(null);
  const [editAmount, setEditAmount] = useState('');
  
  // New goal state
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalCurrent, setGoalCurrent] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('');
  const [goalCategory, setGoalCategory] = useState('Security');

  // Deposit/add funds to goal state
  const [depositGoal, setDepositGoal] = useState<SavingsGoal | null>(null);
  const [depositAmount, setDepositAmount] = useState('');

  // Budget calculations
  const totalAllocated = budgets.reduce((a, b) => a + b.allocated, 0);
  const totalSpent = budgets.reduce((a, b) => a + b.spent, 0);
  const totalRemaining = totalAllocated - totalSpent;
  const totalPercent = totalAllocated > 0 ? Math.round((totalSpent / totalAllocated) * 100) : 0;
  const overThresholdCount = budgets.filter(b => b.allocated > 0 && (b.spent / b.allocated) >= 0.85).length;

  // Goals calculations
  const totalTargetAmount = goals.reduce((a, b) => a + b.targetAmount, 0);
  const totalCurrentAmount = goals.reduce((a, b) => a + b.currentAmount, 0);
  const totalGoalPercent = totalTargetAmount > 0 ? Math.round((totalCurrentAmount / totalTargetAmount) * 100) : 0;
  const totalRemainingToSave = Math.max(0, totalTargetAmount - totalCurrentAmount);

  const budgetHistoryData = isAdmin ? [
    { month: 'Jul', budgeted: 75000, actual: 71000 },
    { month: 'Aug', budgeted: 80000, actual: 63000 },
    { month: 'Sep', budgeted: 80000, actual: 67000 },
    { month: 'Oct', budgeted: 85000, actual: 74000 },
    { month: 'Nov', budgeted: 85000, actual: 66000 },
    { month: 'Dec', budgeted: 85000, actual: 68211 }
  ] : [];

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBudget && editAmount) {
      const val = parseFloat(editAmount);
      if (!isNaN(val) && val > 0) {
        onUpdateBudget({ ...editingBudget, allocated: val });
        setEditingBudget(null);
      }
    }
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (goalTitle && goalTarget) {
      onAddGoal({
        id: `g_${Date.now()}`,
        title: goalTitle,
        targetAmount: parseFloat(goalTarget) || 100000,
        currentAmount: parseFloat(goalCurrent) || 0,
        deadline: goalDeadline || 'Dec 2027',
        category: goalCategory
      });
      setShowGoalModal(false);
      setGoalTitle('');
      setGoalTarget('');
      setGoalCurrent('');
      setGoalDeadline('');
    }
  };

  const handleSaveDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (depositGoal && depositAmount) {
      const val = parseFloat(depositAmount);
      if (!isNaN(val) && val > 0) {
        if (onContributeGoal) {
          await onContributeGoal(depositGoal.id, val);
        }
        setDepositGoal(null);
        setDepositAmount('');
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>
      {/* Top Header with Contextual Theme Badge and Segmented Switcher */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        paddingBottom: '0.5rem',
        borderBottom: '1px solid var(--border-light)'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.25rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', margin: 0 }}>
              {viewMode === 'goals' 
                ? 'Savings Goals & Wealth Milestones' 
                : viewMode === 'budgets' 
                ? 'Budgets & Expense Ceilings' 
                : 'Budgets & Savings Hub'}
            </h2>

            {/* Contextual Mode Badge */}
            {viewMode === 'budgets' && (
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '0.2rem 0.65rem',
                borderRadius: '9999px',
                background: 'rgba(79, 70, 229, 0.08)',
                color: '#4F46E5',
                border: '1px solid rgba(79, 70, 229, 0.22)'
              }}>
                <PieIcon size={12} /> Spending Limits Theme
              </span>
            )}

            {viewMode === 'goals' && (
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '0.2rem 0.65rem',
                borderRadius: '9999px',
                background: 'rgba(5, 150, 105, 0.08)',
                color: '#059669',
                border: '1px solid rgba(5, 150, 105, 0.22)'
              }}>
                <Target size={12} /> Wealth Growth Theme
              </span>
            )}
          </div>

          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: 0 }}>
            {viewMode === 'goals'
              ? 'Accumulate targeted wealth, set milestone deadlines, and track capital growth velocity'
              : viewMode === 'budgets'
              ? 'Control category spending caps, keep daily burn in check, and monitor early threshold warnings'
              : 'Synchronized overview of strict spending limits alongside targeted capital accumulation'}
          </p>
        </div>

        {/* View Switcher Pills */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem',
          background: 'var(--surface-input)',
          padding: '0.3rem',
          borderRadius: '9999px',
          border: '1px solid var(--border-light)'
        }}>
          {/* Budgets Option */}
          <button
            onClick={() => handleSwitchTab('budgets')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.45rem 0.9rem',
              borderRadius: '9999px',
              border: viewMode === 'budgets' ? '1px solid rgba(79, 70, 229, 0.25)' : '1px solid transparent',
              background: viewMode === 'budgets' ? '#FFFFFF' : 'transparent',
              color: viewMode === 'budgets' ? '#4F46E5' : 'var(--text-secondary)',
              boxShadow: viewMode === 'budgets' ? '0 2px 8px rgba(79, 70, 229, 0.12)' : 'none',
              fontSize: '0.82rem',
              fontWeight: viewMode === 'budgets' ? 700 : 500,
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <PieIcon size={14} style={{ color: viewMode === 'budgets' ? '#4F46E5' : 'inherit' }} />
            Budgets & Limits
            <span style={{
              fontSize: '0.65rem',
              padding: '0.1rem 0.4rem',
              borderRadius: '9999px',
              background: viewMode === 'budgets' ? 'rgba(79, 70, 229, 0.10)' : 'rgba(0, 0, 0, 0.05)',
              color: viewMode === 'budgets' ? '#4F46E5' : 'var(--text-muted)',
              fontWeight: 700
            }}>
              {budgets.length}
            </span>
          </button>

          {/* Goals Option */}
          <button
            onClick={() => handleSwitchTab('goals')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.45rem 0.9rem',
              borderRadius: '9999px',
              border: viewMode === 'goals' ? '1px solid rgba(5, 150, 105, 0.25)' : '1px solid transparent',
              background: viewMode === 'goals' ? '#FFFFFF' : 'transparent',
              color: viewMode === 'goals' ? '#059669' : 'var(--text-secondary)',
              boxShadow: viewMode === 'goals' ? '0 2px 8px rgba(5, 150, 105, 0.12)' : 'none',
              fontSize: '0.82rem',
              fontWeight: viewMode === 'goals' ? 700 : 500,
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <Target size={14} style={{ color: viewMode === 'goals' ? '#059669' : 'inherit' }} />
            Savings Goals
            <span style={{
              fontSize: '0.65rem',
              padding: '0.1rem 0.4rem',
              borderRadius: '9999px',
              background: viewMode === 'goals' ? 'rgba(5, 150, 105, 0.10)' : 'rgba(0, 0, 0, 0.05)',
              color: viewMode === 'goals' ? '#059669' : 'var(--text-muted)',
              fontWeight: 700
            }}>
              {goals.length}
            </span>
          </button>

          {/* Combined Option */}
          <button
            onClick={() => handleSwitchTab('all')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.45rem 0.85rem',
              borderRadius: '9999px',
              border: viewMode === 'all' ? '1px solid var(--border-medium)' : '1px solid transparent',
              background: viewMode === 'all' ? '#FFFFFF' : 'transparent',
              color: viewMode === 'all' ? 'var(--text-primary)' : 'var(--text-secondary)',
              boxShadow: viewMode === 'all' ? 'var(--shadow-xs)' : 'none',
              fontSize: '0.82rem',
              fontWeight: viewMode === 'all' ? 700 : 500,
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <LayoutGrid size={13} />
            Combined
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 1: BUDGETS & LIMITS THEME (ROYAL INDIGO & AMBER CAUTION)         */}
      {/* ========================================================================= */}
      {(viewMode === 'budgets' || viewMode === 'all') && (
        <section style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          padding: viewMode === 'all' ? '1.5rem' : '0',
          borderRadius: viewMode === 'all' ? 'var(--radius-lg)' : '0',
          background: viewMode === 'all' ? 'rgba(79, 70, 229, 0.02)' : 'transparent',
          border: viewMode === 'all' ? '1px solid rgba(79, 70, 229, 0.12)' : 'none'
        }}>
          {/* Action Header for Budgets */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: '28px',
                height: '28px',
                borderRadius: '8px',
                background: 'rgba(79, 70, 229, 0.12)',
                color: '#4F46E5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <PieIcon size={16} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                Monthly Spending Limits & Caps
              </h3>
            </div>

            <div style={{ display: 'flex', gap: '0.65rem' }}>
              <button 
                onClick={onOpenArthAI}
                className="btn-glass"
                style={{ fontSize: '0.82rem', padding: '0.5rem 0.95rem', border: '1px solid rgba(79, 70, 229, 0.25)', color: '#4F46E5' }}
              >
                <Sparkles size={14} style={{ color: '#4F46E5' }} /> AI Limit Advisor
              </button>
            </div>
          </div>

          {/* Budgets KPI Cards (Indigo Theme) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '1rem'
          }}>
            {/* Total Budget Card */}
            <div className="glass-panel" style={{
              padding: '1.25rem',
              borderLeft: '4px solid #4F46E5',
              background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.04) 0%, rgba(255, 255, 255, 0.9) 100%)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                  Total Monthly Limit
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '0.1rem 0.45rem', borderRadius: '4px', background: 'rgba(79, 70, 229, 0.10)', color: '#4F46E5' }}>
                  CAP
                </span>
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#4F46E5', fontFamily: 'var(--font-display)', marginTop: '4px' }}>
                ₹{totalAllocated.toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Assigned across {budgets.length} expense categories
              </div>
            </div>

            {/* Total Spent Card */}
            <div className="glass-panel" style={{
              padding: '1.25rem',
              borderLeft: '4px solid #D97706',
              background: 'linear-gradient(135deg, rgba(217, 119, 6, 0.04) 0%, rgba(255, 255, 255, 0.9) 100%)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                  Total Spent This Month
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '0.1rem 0.45rem', borderRadius: '4px', background: 'rgba(217, 119, 6, 0.12)', color: '#D97706' }}>
                  {totalPercent}%
                </span>
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#D97706', fontFamily: 'var(--font-display)', marginTop: '4px' }}>
                ₹{totalSpent.toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                {overThresholdCount > 0 ? `⚠️ ${overThresholdCount} category near limit` : '✓ All categories healthy'}
              </div>
            </div>

            {/* Remaining Spending Room */}
            <div className="glass-panel" style={{
              padding: '1.25rem',
              borderLeft: '4px solid #10B981',
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.04) 0%, rgba(255, 255, 255, 0.9) 100%)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                  Remaining Headroom
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '0.1rem 0.45rem', borderRadius: '4px', background: 'rgba(16, 185, 129, 0.10)', color: '#10B981' }}>
                  SAFE
                </span>
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#10B981', fontFamily: 'var(--font-display)', marginTop: '4px' }}>
                ₹{totalRemaining.toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Safe daily allowance: ~₹{Math.round(totalRemaining / 10).toLocaleString('en-IN')}/day
              </div>
            </div>
          </div>

          {/* Category Budgets Grid */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                  Category Allocations & Active Thresholds
                </h4>
                <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                  Automatic alert triggered when spending reaches 85% of assigned ceiling
                </p>
              </div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
              gap: '1rem'
            }}>
              {budgets.map(b => {
                const pct = Math.round((b.spent / b.allocated) * 100);
                const remaining = b.allocated - b.spent;
                const isNearLimit = pct >= 85;

                return (
                  <div 
                    key={b.id}
                    style={{
                      background: 'var(--surface-input)',
                      border: isNearLimit ? '1px solid rgba(245, 158, 11, 0.45)' : '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.15rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <div style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '8px',
                          background: `${b.color}18`,
                          color: b.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700
                        }}>
                          <PieIcon size={16} />
                        </div>
                        <div>
                          <h5 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                            {b.name}
                          </h5>
                          <span style={{ fontSize: '0.72rem', color: isNearLimit ? '#D97706' : 'var(--text-muted)', fontWeight: isNearLimit ? 600 : 400 }}>
                            {isNearLimit ? '⚠️ 85%+ Ceiling Alert' : '✓ Normal velocity'}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setEditingBudget(b);
                          setEditAmount(b.allocated.toString());
                        }}
                        title="Edit Budget Limit"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--text-secondary)',
                          cursor: 'pointer',
                          padding: '6px',
                          borderRadius: '6px'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = '#4F46E5';
                          e.currentTarget.style.background = 'rgba(79, 70, 229, 0.08)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = 'var(--text-secondary)';
                          e.currentTarget.style.background = 'transparent';
                        }}
                      >
                        <Edit2 size={14} />
                      </button>
                    </div>

                    {/* Progress bar */}
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.35rem' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>
                          ₹{b.spent.toLocaleString('en-IN')} of ₹{b.allocated.toLocaleString('en-IN')}
                        </span>
                        <span style={{ fontWeight: 700, color: isNearLimit ? '#D97706' : '#4F46E5', fontFamily: 'var(--font-mono)' }}>
                          {pct}%
                        </span>
                      </div>

                      <div style={{
                        width: '100%',
                        height: '7px',
                        borderRadius: '9999px',
                        background: 'rgba(0, 0, 0, 0.06)',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${Math.min(pct, 100)}%`,
                          height: '100%',
                          background: isNearLimit 
                            ? 'linear-gradient(90deg, #F59E0B, #DC2626)' 
                            : 'linear-gradient(90deg, #4F46E5, #6366F1)',
                          boxShadow: `0 0 8px ${isNearLimit ? 'rgba(245, 158, 11, 0.4)' : 'rgba(79, 70, 229, 0.4)'}`,
                          transition: 'width 0.4s ease'
                        }} />
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--text-muted)', paddingTop: '0.2rem' }}>
                      <span>Remaining Room: <strong style={{ color: remaining > 0 ? '#10B981' : '#DC2626' }}>₹{remaining.toLocaleString('en-IN')}</strong></span>
                      <span>Ceiling Cap</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Historical Planned vs Actual Chart (Indigo Limit Bars) */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                  Planned Budget vs Actual Spending
                </h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                  6-Month discipline & limit compliance tracking
                </p>
              </div>
              <div style={{ display: 'flex', gap: '1rem', fontSize: '0.76rem', fontWeight: 600 }}>
                <span style={{ color: '#4F46E5', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#4F46E5', display: 'inline-block' }} /> Budget Limit
                </span>
                <span style={{ color: '#E85D2F', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#E85D2F', display: 'inline-block' }} /> Actual Spend
                </span>
              </div>
            </div>

            <div style={{ width: '100%', height: '220px' }}>
              {budgetHistoryData.length === 0 ? (
                <div style={{
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px dashed var(--border-light)',
                  color: 'var(--text-muted)',
                  fontSize: '0.82rem'
                }}>
                  Historical budget data will appear here once multi-month budget history is available.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={budgetHistoryData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                    <XAxis dataKey="month" stroke="rgba(0,0,0,0.15)" tick={{ fill: '#64748b', fontSize: 11 }} />
                    <YAxis stroke="rgba(0,0,0,0.15)" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={(v) => `₹${v/1000}k`} />
                    <Tooltip 
                      formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, '']}
                      contentStyle={{ backgroundColor: 'var(--surface-card)', border: '1px solid var(--border-light)', borderRadius: '8px', color: 'var(--text-primary)', boxShadow: 'var(--shadow-md)' }}
                    />
                    <Bar dataKey="budgeted" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="actual" fill="#E85D2F" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* SECTION 2: SAVINGS GOALS THEME (VIBRANT EMERALD & WEALTH ACCUMULATION)     */}
      {/* ========================================================================= */}
      {(viewMode === 'goals' || viewMode === 'all') && (
        <section style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          padding: viewMode === 'all' ? '1.5rem' : '0',
          borderRadius: viewMode === 'all' ? 'var(--radius-lg)' : '0',
          background: viewMode === 'all' ? 'rgba(5, 150, 105, 0.02)' : 'transparent',
          border: viewMode === 'all' ? '1px solid rgba(5, 150, 105, 0.12)' : 'none'
        }}>
          {/* Action Header for Savings Goals */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: '28px',
                height: '28px',
                borderRadius: '8px',
                background: 'rgba(5, 150, 105, 0.12)',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Target size={16} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                Target Wealth Goals & Milestone Tracking
              </h3>
            </div>

            <div style={{ display: 'flex', gap: '0.65rem' }}>
              <button 
                onClick={() => setShowGoalModal(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  padding: '0.55rem 1.15rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
                  color: '#FFFFFF',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(5, 150, 105, 0.35)',
                  transition: 'all 0.2s ease'
                }}
              >
                <Plus size={15} /> Add Savings Goal
              </button>
            </div>
          </div>

          {/* Savings Goals KPI Cards (Emerald Wealth Theme) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '1rem'
          }}>
            {/* Total Target Card */}
            <div className="glass-panel" style={{
              padding: '1.25rem',
              borderLeft: '4px solid #059669',
              background: 'linear-gradient(135deg, rgba(5, 150, 105, 0.05) 0%, rgba(255, 255, 255, 0.9) 100%)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                  Target Capital Corpus
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '0.1rem 0.45rem', borderRadius: '4px', background: 'rgba(5, 150, 105, 0.12)', color: '#059669' }}>
                  TARGET
                </span>
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#059669', fontFamily: 'var(--font-display)', marginTop: '4px' }}>
                ₹{totalTargetAmount.toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Across {goals.length} dedicated wealth milestones
              </div>
            </div>

            {/* Total Accumulated Card */}
            <div className="glass-panel" style={{
              padding: '1.25rem',
              borderLeft: '4px solid #10B981',
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(255, 255, 255, 0.9) 100%)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                  Corpus Saved So Far
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '0.1rem 0.45rem', borderRadius: '4px', background: 'rgba(16, 185, 129, 0.12)', color: '#059669' }}>
                  {totalGoalPercent}%
                </span>
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#10B981', fontFamily: 'var(--font-display)', marginTop: '4px' }}>
                ₹{totalCurrentAmount.toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                ₹{totalRemainingToSave.toLocaleString('en-IN')} remaining to complete targets
              </div>
            </div>

            {/* Savings Velocity / Milestones Count */}
            <div className="glass-panel" style={{
              padding: '1.25rem',
              borderLeft: '4px solid #D97706',
              background: 'linear-gradient(135deg, rgba(217, 119, 6, 0.05) 0%, rgba(255, 255, 255, 0.9) 100%)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                  Savings Milestone Status
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '0.1rem 0.45rem', borderRadius: '4px', background: 'rgba(217, 119, 6, 0.12)', color: '#D97706' }}>
                  ON TRACK
                </span>
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#D97706', fontFamily: 'var(--font-display)', marginTop: '4px' }}>
                {goals.length} Active Targets
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Average target deadline: ~18-36 months horizon
              </div>
            </div>
          </div>

          {/* Savings Goals Grid (Rich Milestone Cards with Emerald Theme) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '1.25rem'
          }}>
            {goals.map(g => {
              const progress = Math.min(Math.round((g.currentAmount / g.targetAmount) * 100), 100);
              const remaining = Math.max(0, g.targetAmount - g.currentAmount);

              return (
                <div 
                  key={g.id}
                  style={{
                    background: 'var(--surface-card)',
                    border: '1px solid rgba(5, 150, 105, 0.22)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.35rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                    boxShadow: '0 4px 18px rgba(5, 150, 105, 0.06)',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  {/* Subtle decorative emerald gradient accent top border */}
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    background: 'linear-gradient(90deg, #059669, #10B981, #34D399)'
                  }} />

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                        <span style={{
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          padding: '0.15rem 0.5rem',
                          borderRadius: '9999px',
                          background: 'rgba(5, 150, 105, 0.10)',
                          color: '#059669',
                          border: '1px solid rgba(5, 150, 105, 0.20)'
                        }}>
                          {g.category}
                        </span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <Clock size={11} /> Target: {g.deadline}
                        </span>
                      </div>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                        {g.title}
                      </h4>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span style={{
                        fontSize: '1.25rem',
                        fontWeight: 800,
                        color: '#059669',
                        fontFamily: 'var(--font-mono)'
                      }}>
                        {progress}%
                      </span>
                    </div>
                  </div>

                  {/* Visual Progress Bar with Checkpoints */}
                  <div>
                    <div style={{
                      width: '100%',
                      height: '10px',
                      borderRadius: '9999px',
                      background: 'rgba(5, 150, 105, 0.08)',
                      overflow: 'hidden',
                      margin: '0.35rem 0'
                    }}>
                      <div style={{
                        width: `${progress}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, #059669, #10B981)',
                        boxShadow: '0 0 12px rgba(16, 185, 129, 0.45)',
                        transition: 'width 0.5s ease'
                      }} />
                    </div>

                    {/* Milestone Checkpoint Markers */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      <span style={{ color: progress >= 25 ? '#059669' : 'inherit', fontWeight: progress >= 25 ? 700 : 400 }}>25%</span>
                      <span style={{ color: progress >= 50 ? '#059669' : 'inherit', fontWeight: progress >= 50 ? 700 : 400 }}>50%</span>
                      <span style={{ color: progress >= 75 ? '#059669' : 'inherit', fontWeight: progress >= 75 ? 700 : 400 }}>75%</span>
                      <span style={{ color: progress >= 100 ? '#059669' : 'inherit', fontWeight: progress >= 100 ? 700 : 400 }}>100% Target</span>
                    </div>
                  </div>

                  {/* Amount Breakdown */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '0.75rem 0.9rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--surface-input)',
                    border: '1px solid var(--border-light)',
                    fontSize: '0.8rem'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Accumulated</div>
                      <div style={{ fontWeight: 700, color: '#059669', fontFamily: 'var(--font-mono)' }}>
                        ₹{g.currentAmount.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Target Goal</div>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                        ₹{g.targetAmount.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  {/* Actions for Goal */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      Remaining: <strong style={{ color: '#059669' }}>₹{remaining.toLocaleString('en-IN')}</strong>
                    </span>

                    <button
                      onClick={() => {
                        setDepositGoal(g);
                        setDepositAmount('');
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        padding: '0.4rem 0.8rem',
                        borderRadius: 'var(--radius-sm)',
                        background: 'rgba(5, 150, 105, 0.08)',
                        color: '#059669',
                        border: '1px solid rgba(5, 150, 105, 0.25)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#059669';
                        e.currentTarget.style.color = '#FFFFFF';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(5, 150, 105, 0.08)';
                        e.currentTarget.style.color = '#059669';
                      }}
                    >
                      <Plus size={12} /> Add Deposit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Motivational Wealth Accumulation Insight Card */}
          <div className="glass-panel" style={{
            padding: '1.25rem 1.5rem',
            background: 'linear-gradient(135deg, rgba(5, 150, 105, 0.08) 0%, rgba(16, 185, 129, 0.03) 100%)',
            border: '1px solid rgba(5, 150, 105, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: '#059669',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 10px rgba(5, 150, 105, 0.35)'
              }}>
                <TrendingUp size={20} />
              </div>
              <div>
                <h5 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                  {isAdmin
                    ? 'Savings Velocity: High Momentum'
                    : goals.length === 0
                      ? 'Savings Progress: No Goals Yet'
                      : `Savings Progress: ${totalGoalPercent}% Funded`}
                </h5>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '2px 0 0' }}>
                  {isAdmin
                    ? 'At your current average monthly savings allocation, your Emergency Fund will achieve 100% completion by October 2026.'
                    : goals.length === 0
                      ? 'Create a savings goal to track progress from your recorded contributions.'
                      : `Progress is calculated from your recorded contributions across ${goals.length} active savings goal${goals.length === 1 ? '' : 's'}.`}
                </p>
              </div>
            </div>

            <button
              onClick={onOpenArthAI}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.78rem',
                fontWeight: 700,
                padding: '0.45rem 0.95rem',
                borderRadius: 'var(--radius-md)',
                background: '#FFFFFF',
                color: '#059669',
                border: '1px solid rgba(5, 150, 105, 0.30)',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-xs)'
              }}
            >
              <Sparkles size={13} /> Optimize Wealth Plan
            </button>
          </div>
        </section>
      )}

      {/* Edit Budget Modal */}
      {editingBudget && (
        <div className="modal-overlay" onClick={() => setEditingBudget(null)}>
          <div 
            className="glass-panel animate-slide-up"
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: '400px', padding: '2rem', background: 'var(--surface-card)', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-xl)', borderRadius: 'var(--radius-xl)' }}
          >
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
              Update Budget Ceiling: {editingBudget.name}
            </h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Current monthly spending in this category: ₹{editingBudget.spent.toLocaleString('en-IN')}
            </p>

            <form onSubmit={handleSaveBudget}>
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  Monthly Limit (₹ INR)
                </label>
                <input
                  type="number"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  className="glass-input"
                  style={{ fontSize: '1.1rem', fontWeight: 700 }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setEditingBudget(null)} className="btn-glass">
                  Cancel
                </button>
                <button type="submit" style={{
                  padding: '0.6rem 1.25rem',
                  borderRadius: 'var(--radius-md)',
                  background: '#4F46E5',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}>
                  Save Limit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Goal Modal (Emerald Theme) */}
      {showGoalModal && (
        <div className="modal-overlay" onClick={() => setShowGoalModal(false)}>
          <div 
            className="glass-panel animate-slide-up"
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: '440px', padding: '2rem', background: 'var(--surface-card)', border: '1px solid rgba(5, 150, 105, 0.25)', boxShadow: 'var(--shadow-xl)', borderRadius: 'var(--radius-xl)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(5, 150, 105, 0.12)', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Target size={16} />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                Create New Savings Goal
              </h3>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Define a wealth objective to track progress towards your financial milestone
            </p>

            <form onSubmit={handleCreateGoal} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                  Goal Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Higher Education Fund, Home Downpayment"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  className="glass-input"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Target Corpus (₹) *
                  </label>
                  <input
                    type="number"
                    placeholder="500000"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    className="glass-input"
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Saved So Far (₹)
                  </label>
                  <input
                    type="number"
                    placeholder="100000"
                    value={goalCurrent}
                    onChange={(e) => setGoalCurrent(e.target.value)}
                    className="glass-input"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Target Deadline
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Dec 2027"
                    value={goalDeadline}
                    onChange={(e) => setGoalDeadline(e.target.value)}
                    className="glass-input"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Goal Category
                  </label>
                  <select
                    value={goalCategory}
                    onChange={(e) => setGoalCategory(e.target.value)}
                    className="glass-input"
                  >
                    <option value="Security">Security / Emergency</option>
                    <option value="Vehicle">Vehicle / Auto</option>
                    <option value="Leisure">Leisure / Travel</option>
                    <option value="Housing">Housing / Property</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setShowGoalModal(false)} className="btn-glass">
                  Cancel
                </button>
                <button type="submit" style={{
                  padding: '0.6rem 1.25rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(5, 150, 105, 0.35)'
                }}>
                  Save Wealth Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Deposit Modal for Savings Goal */}
      {depositGoal && (
        <div className="modal-overlay" onClick={() => setDepositGoal(null)}>
          <div 
            className="glass-panel animate-slide-up"
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: '380px', padding: '1.75rem', background: 'var(--surface-card)', border: '1px solid rgba(5, 150, 105, 0.25)', boxShadow: 'var(--shadow-xl)', borderRadius: 'var(--radius-xl)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(5, 150, 105, 0.12)', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Wallet size={16} />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                Add Deposit to Goal
              </h3>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              {depositGoal.title} (Currently: ₹{depositGoal.currentAmount.toLocaleString('en-IN')} / ₹{depositGoal.targetAmount.toLocaleString('en-IN')})
            </p>

            <form onSubmit={handleSaveDeposit}>
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  Deposit Amount (₹ INR)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 10000"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="glass-input"
                  style={{ fontSize: '1.1rem', fontWeight: 700 }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setDepositGoal(null)} className="btn-glass">
                  Cancel
                </button>
                <button type="submit" style={{
                  padding: '0.6rem 1.25rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(5, 150, 105, 0.35)'
                }}>
                  Confirm Deposit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
