import React, { useState } from 'react';
import { Search, Bell, Shield, LogOut, ChevronDown, RefreshCw, UserCheck, Sparkles } from 'lucide-react';
import type { User } from '../../types';

interface NavbarProps {
  currentUser: User | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAddTx: () => void;
  onOpenBankSync: () => void;
  onOpenNotifications: () => void;
  onOpenArthAI: () => void;
  unreadNotifsCount: number;
  onNavigateAuth: (view: 'login' | 'register' | null) => void;
  onSwitchUserRole: (role: 'USER' | 'ADMIN') => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeTab,
  setActiveTab,
  onOpenBankSync,
  onOpenNotifications,
  onOpenArthAI,
  unreadNotifsCount,
  onNavigateAuth,
  onSwitchUserRole,
  onLogout
}) => {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const navItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'transactions', label: 'Transactions' },
    { id: 'budgets', label: 'Budgets' },
    { id: 'investments', label: 'Investments' },
    { id: 'reports', label: 'Reports' },
    { id: 'arth-ai', label: 'Arth AI', icon: Sparkles },
    ...(currentUser?.role === 'ADMIN' ? [{ id: 'admin', label: 'Admin Console' }] : [])
  ];

  return (
    <header style={{
      position: 'sticky',
      top: '1rem',
      zIndex: 40,
      width: '100%',
      maxWidth: '1440px',
      margin: '0 auto 1.5rem',
      padding: '0 1rem'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.55rem 1.1rem',
        borderRadius: '9999px',
        background: 'var(--surface-card)',
        border: '1px solid var(--border-light)',
        boxShadow: 'var(--shadow-sm)'
      }}>
        {/* Brand Logo & Name */}
        <div 
          onClick={() => setActiveTab('overview')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            cursor: 'pointer',
            paddingRight: '1rem'
          }}
        >
          {/* Official ShivShakti Logo */}
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'radial-gradient(circle, #ffffff 10%, #ececec 100%)',
            border: '2px solid rgba(230, 57, 70, 0.4)',
            boxShadow: '0 0 12px rgba(230, 57, 70, 0.35)',
            flexShrink: 0
          }}>
            <img 
              src="/assets/arthshakti-logo.png" 
              alt="ArthShakti ShivShakti Official Logo" 
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain'
              }}
            />
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{
              fontSize: '1.1rem',
              fontWeight: 800,
              letterSpacing: '-0.02em',
              fontFamily: 'var(--font-display)',
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}>
              ArthShakti
              <span style={{
                fontSize: '0.6rem',
                fontWeight: 700,
                color: 'var(--brand-red)',
                border: '1px solid var(--border-red)',
                background: 'var(--surface-red-muted)',
                padding: '0.1rem 0.35rem',
                borderRadius: '4px',
                letterSpacing: '0.04em',
                textTransform: 'uppercase'
              }}>IN</span>
            </span>
            <span style={{
              fontSize: '0.62rem',
              color: 'var(--text-muted)',
              fontWeight: 500,
              letterSpacing: '0.03em'
            }}>
              Your Money. Your Power.
            </span>
          </div>
        </div>

        {/* Center Nav Pills (Inspired directly by Image 2 reference) */}
        <nav style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.25rem',
          background: 'rgba(0, 0, 0, 0.04)',
          padding: '0.25rem 0.35rem',
          borderRadius: '9999px',
          border: '1px solid var(--border-light)'
        }}>
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'arth-ai') onOpenArthAI();
                  setActiveTab(item.id);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.42rem 1rem',
                  borderRadius: '9999px',
                  border: 'none',
                  background: isActive ? '#1A1A1A' : 'transparent',
                  color: isActive ? '#FFFFFF' : 'var(--text-secondary)',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  transition: 'all 0.18s ease'
                }}
              >
                {item.label}
                {Icon && (
                  <Icon size={13} style={{ color: isActive ? '#FFFFFF' : 'var(--brand-red)' }} />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Section: Search, Bank Status, Notifications, Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          {/* Search Trigger */}
          {searchOpen ? (
            <div style={{ position: 'relative' }}>
              <input
                autoFocus
                type="text"
                placeholder="Search transactions..."
                onBlur={() => setSearchOpen(false)}
                style={{
                  padding: '0.4rem 1rem 0.4rem 2rem',
                  fontSize: '0.8rem',
                  borderRadius: '9999px',
                  background: 'var(--surface-input)',
                  border: '1px solid rgba(193, 18, 31, 0.35)',
                  color: 'var(--text-primary)',
                  width: '210px',
                  outline: 'none',
                  fontFamily: 'var(--font-sans)'
                }}
              />
              <Search size={14} style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            </div>
          ) : (
            <button
              onClick={() => setSearchOpen(true)}
              title="Search transactions"
              className="btn-icon"
            >
              <Search size={16} />
            </button>
          )}

          {/* Bank Sync Indicator & Action */}
          <button
            onClick={onOpenBankSync}
            title="Mock Bank Integration Status"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.38rem 0.8rem',
              borderRadius: '9999px',
              background: 'rgba(22, 163, 74, 0.08)',
              border: '1px solid rgba(22, 163, 74, 0.22)',
              color: 'var(--success)',
              fontSize: '0.76rem',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'var(--font-sans)'
            }}
          >
            <RefreshCw size={12} style={{ animation: 'spin 12s linear infinite' }} />
            <span>Bank: Synced</span>
          </button>

          {/* Notifications Bell */}
          <button
            onClick={onOpenNotifications}
            title="Notifications"
            className="btn-icon"
            style={{ position: 'relative' }}
          >
            <Bell size={16} />
            {unreadNotifsCount > 0 && (
              <span className="notif-badge">{unreadNotifsCount}</span>
            )}
          </button>

          {/* User Profile Avatar & Dropdown */}
          <div style={{ position: 'relative' }}>
            {currentUser ? (
              <div 
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer',
                  padding: '3px 3px 3px 3px',
                  borderRadius: '9999px',
                  border: '1px solid var(--border-light)',
                  background: 'var(--surface-card-warm)'
                }}
              >
                <img
                  src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80'}
                  alt={currentUser.name}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    objectFit: 'cover'
                  }}
                />
                <ChevronDown size={14} style={{ color: 'var(--text-muted)', marginRight: '4px' }} />
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => onNavigateAuth('login')}
                  className="btn-glass"
                  style={{ fontSize: '0.8rem', padding: '0.35rem 0.85rem' }}
                >
                  Sign In
                </button>
                <button
                  onClick={() => onNavigateAuth('register')}
                  className="btn-primary"
                  style={{ fontSize: '0.8rem', padding: '0.35rem 0.85rem' }}
                >
                  Join
                </button>
              </div>
            )}

            {/* Profile Dropdown Menu */}
            {profileMenuOpen && currentUser && (
              <div style={{
                position: 'absolute',
                right: 0,
                top: '48px',
                width: '240px',
                background: 'var(--surface-card)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-xl)',
                padding: '0.75rem',
                zIndex: 60,
                animation: 'fadeSlideDown 0.18s ease forwards'
              }}>
                <div style={{ paddingBottom: '0.65rem', borderBottom: '1px solid var(--border-light)', marginBottom: '0.5rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{currentUser.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{currentUser.email}</div>
                  <div style={{ marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span className={`badge ${currentUser.role === 'ADMIN' ? 'badge-warning' : 'badge-verified'}`}>
                      {currentUser.role === 'ADMIN' ? 'Platform Administrator' : 'Personal Finance User'}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <button
                    onClick={() => {
                      onSwitchUserRole(currentUser.role === 'USER' ? 'ADMIN' : 'USER');
                      setProfileMenuOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-primary)',
                      fontSize: '0.82rem',
                      fontFamily: 'var(--font-sans)',
                      padding: '0.45rem 0.5rem',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      width: '100%'
                    }}
                  >
                    <UserCheck size={15} style={{ color: 'var(--brand-red)' }} />
                    Switch to {currentUser.role === 'USER' ? 'Admin Role' : 'User Role'}
                  </button>

                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onNavigateAuth('login');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-primary)',
                      fontSize: '0.82rem',
                      fontFamily: 'var(--font-sans)',
                      padding: '0.45rem 0.5rem',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      width: '100%'
                    }}
                  >
                    <Shield size={15} style={{ color: 'var(--text-muted)' }} />
                    Security & Session
                  </button>

                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onLogout();
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      background: 'transparent',
                      border: 'none',
                      borderTop: '1px solid var(--border-light)',
                      color: 'var(--danger)',
                      fontSize: '0.82rem',
                      fontFamily: 'var(--font-sans)',
                      padding: '0.55rem 0.5rem 0.45rem',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      marginTop: '0.3rem',
                      width: '100%'
                    }}
                  >
                    <LogOut size={15} />
                    Log Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
