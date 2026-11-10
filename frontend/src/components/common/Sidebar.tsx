import React from 'react';
import { CreditCard, PieChart, Target, Sparkles, Settings, ArrowUpRight, ShieldCheck } from 'lucide-react';
import type { FinancialAccount } from '../../types';

interface SidebarProps {
  activeSection: string;
  setActiveSection: (sec: string) => void;
  accounts: FinancialAccount[];
  onOpenBankSync: () => void;
  onOpenArthAI: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  setActiveSection,
  accounts,
  onOpenBankSync,
  onOpenArthAI,
  onNavigateTab
}) => {
  const menuItems = [
    { 
      id: 'overview', 
      label: 'Accounts & Hero', 
      icon: CreditCard,
      accentColor: '#C1121F',
      activeBg: 'rgba(193, 18, 31, 0.08)',
      activeBorder: 'rgba(193, 18, 31, 0.20)',
      indicatorGlow: '0 0 10px rgba(193, 18, 31, 0.45)'
    },
    { 
      id: 'budgets', 
      label: 'Budgets & Limits', 
      icon: PieChart,
      accentColor: '#4F46E5', // Distinct Royal Indigo Theme
      activeBg: 'rgba(79, 70, 229, 0.08)',
      activeBorder: 'rgba(79, 70, 229, 0.25)',
      indicatorGlow: '0 0 10px rgba(79, 70, 229, 0.45)',
      badge: 'Limits'
    },
    { 
      id: 'goals', 
      label: 'Savings Goals', 
      icon: Target,
      accentColor: '#059669', // Distinct Vibrant Emerald Wealth Theme
      activeBg: 'rgba(5, 150, 105, 0.08)',
      activeBorder: 'rgba(5, 150, 105, 0.25)',
      indicatorGlow: '0 0 10px rgba(5, 150, 105, 0.45)',
      badge: 'Growth'
    },
    { 
      id: 'insights', 
      label: 'Arth AI Insights', 
      icon: Sparkles, 
      highlight: true,
      accentColor: '#E85D2F',
      activeBg: 'rgba(232, 93, 47, 0.08)',
      activeBorder: 'rgba(232, 93, 47, 0.22)',
      indicatorGlow: '0 0 10px rgba(232, 93, 47, 0.40)'
    },
    { 
      id: 'settings', 
      label: 'Settings & Security', 
      icon: Settings,
      accentColor: '#475569',
      activeBg: 'rgba(71, 85, 105, 0.08)',
      activeBorder: 'rgba(71, 85, 105, 0.20)',
      indicatorGlow: '0 0 10px rgba(71, 85, 105, 0.35)'
    }
  ];

  const totalBankBalance = accounts.reduce((acc, curr) => acc + curr.balance, 0);

  return (
    <aside style={{
      width: '240px',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.25rem',
      flexShrink: 0
    }}>
      {/* Main Navigation Panel */}
      <div className="glass-panel" style={{
        padding: '1.25rem 0.85rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.45rem'
      }}>
        {menuItems.map((item) => {
          const isActive = activeSection === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveSection(item.id);
                if (onNavigateTab) {
                  if (item.id === 'overview') onNavigateTab('overview');
                  else if (item.id === 'budgets' || item.id === 'goals') onNavigateTab('budgets');
                  else if (item.id === 'insights') {
                    onOpenArthAI();
                    onNavigateTab('arth-ai');
                  }
                  else if (item.id === 'settings') onNavigateTab('settings');
                }
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                width: '100%',
                padding: '0.82rem 1.05rem',
                borderRadius: 'var(--radius-md)',
                border: isActive ? `1px solid ${item.activeBorder}` : '1px solid transparent',
                background: isActive ? item.activeBg : 'transparent',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontSize: '0.92rem',
                fontWeight: isActive ? 700 : 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                textAlign: 'left',
                position: 'relative'
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.color = 'var(--text-primary)';
                  e.currentTarget.style.background = 'rgba(0, 0, 0, 0.03)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.color = 'var(--text-secondary)';
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              {isActive && (
                <div style={{
                  position: 'absolute',
                  left: 0,
                  top: '20%',
                  bottom: '20%',
                  width: '3.5px',
                  borderRadius: '0 3px 3px 0',
                  backgroundColor: item.accentColor,
                  boxShadow: item.indicatorGlow
                }} />
              )}
              <Icon 
                size={18} 
                style={{ 
                  color: isActive ? item.accentColor : item.highlight ? item.accentColor : 'var(--text-secondary)',
                  transition: 'color 0.2s ease',
                  flexShrink: 0
                }} 
              />
              <span style={{ 
                color: isActive ? 'var(--text-primary)' : 'inherit',
                fontWeight: isActive ? 700 : 500 
              }}>
                {item.label}
              </span>
              {item.badge && (
                <span style={{
                  marginLeft: 'auto',
                  fontSize: '0.62rem',
                  padding: '0.12rem 0.45rem',
                  borderRadius: '9999px',
                  background: isActive ? `${item.accentColor}18` : 'rgba(0, 0, 0, 0.04)',
                  color: item.accentColor,
                  fontWeight: 700,
                  border: `1px solid ${item.accentColor}30`
                }}>
                  {item.badge}
                </span>
              )}
              {item.highlight && (
                <span style={{
                  marginLeft: 'auto',
                  fontSize: '0.62rem',
                  padding: '0.15rem 0.45rem',
                  borderRadius: '9999px',
                  background: 'linear-gradient(135deg, rgba(193, 18, 31, 0.10), rgba(232, 93, 47, 0.10))',
                  border: '1px solid rgba(193, 18, 31, 0.22)',
                  color: '#C1121F',
                  fontWeight: 700
                }}>
                  AI
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Linked Bank Accounts Quick Status Card */}
      <div className="glass-panel" style={{
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block' }}>
              Linked Accounts (3)
            </span>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
              ₹{totalBankBalance.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </span>
          </div>
          <button 
            onClick={onOpenBankSync}
            title="Manage bank integration"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--brand-red)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              fontSize: '0.75rem',
              fontWeight: 600,
              gap: '2px'
            }}
          >
            Manage <ArrowUpRight size={13} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {accounts.map(acc => (
            <div 
              key={acc.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.55rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(0, 0, 0, 0.02)',
                border: '1px solid var(--border-light)',
                fontSize: '0.8rem'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{acc.bankName}</span>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{acc.accountNumberMasked}</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                  ₹{(acc.balance / 1000).toFixed(1)}k
                </div>
                <div style={{ fontSize: '0.65rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '2px' }}>
                  <ShieldCheck size={10} /> Active
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Security / Consent disclaimer */}
        <div style={{
          marginTop: '0.25rem',
          padding: '0.5rem',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--surface-card-warm)',
          border: '1px solid rgba(193, 18, 31, 0.08)',
          fontSize: '0.68rem',
          color: 'var(--text-secondary)',
          lineHeight: 1.3
        }}>
          Direct bank synchronization is monitored under encrypted 256-bit sandbox protocols.
        </div>
      </div>
    </aside>
  );
};
