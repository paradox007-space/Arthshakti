import React, { useState } from 'react';
import { 
  User, Shield, CreditCard, Lock, RefreshCw, 
  Trash2, CheckCircle2, Download
} from 'lucide-react';
import type { FinancialAccount, User as UserType } from '../types';

interface SettingsPageProps {
  currentUser: UserType | null;
  accounts: FinancialAccount[];
  onOpenBankSync: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ currentUser, accounts, onOpenBankSync }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'accounts' | 'privacy'>('profile');
  
  // Profile state
  const [name, setName] = useState(currentUser?.name || 'ujjwal dubey');
  const [phone, setPhone] = useState(currentUser?.phone || '+91 98765 43210');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Security state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice('Profile information updated successfully.');
    setTimeout(() => setSavedNotice(null), 3000);
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd.length >= 8) {
      setSavedNotice('Password updated. Active sessions refreshed.');
      setCurrentPwd('');
      setNewPwd('');
      setTimeout(() => setSavedNotice(null), 3000);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
          Account Settings & Security
        </h2>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
          Manage your personal details, connected banking feeds, encryption keys, and privacy preferences
        </p>
      </div>

      {/* Settings Navigation Tabs */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        borderBottom: '1px solid var(--border-glass)',
        paddingBottom: '0.5rem'
      }}>
        {[
          { id: 'profile', label: 'User Profile', icon: User },
          { id: 'security', label: 'Security & Auth', icon: Shield },
          { id: 'accounts', label: 'Connected Banks', icon: CreditCard },
          { id: 'privacy', label: 'Privacy & Data Export', icon: Lock }
        ].map(tab => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={isActive ? 'btn-glass btn-glass-active' : 'btn-glass'}
              style={{ fontSize: '0.84rem', padding: '0.5rem 1rem' }}
            >
              <Icon size={15} style={{ color: isActive ? 'var(--brand-red)' : 'inherit' }} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {savedNotice && (
        <div style={{
          padding: '0.85rem 1.25rem',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(16, 185, 129, 0.12)',
          border: '1px solid rgba(16, 185, 129, 0.35)',
          color: '#10b981',
          fontSize: '0.82rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          animation: 'fadeIn 0.2s ease'
        }}>
          <CheckCircle2 size={16} />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Tab 1: Profile */}
      {activeTab === 'profile' && (
        <div className="glass-panel" style={{ padding: '2rem', maxWidth: '640px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem' }}>
            Personal Information
          </h3>

          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="glass-input"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                Email Address (Verified)
              </label>
              <input
                type="email"
                value={currentUser?.email || 'ujjwaldubey29aug@gmail.com'}
                disabled
                className="glass-input"
                style={{ opacity: 0.7, cursor: 'not-allowed' }}
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                Primary login credential. Contact admin to alter domain affiliation.
              </span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                Mobile Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="glass-input"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                Assigned Platform Role
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className={`badge ${currentUser?.role === 'ADMIN' ? 'badge-warning' : 'badge-verified'}`}>
                  {currentUser?.role === 'ADMIN' ? 'System Administrator' : 'Standard Financial Member'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <button type="submit" className="btn-primary">
                Save Profile Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab 2: Security & Auth */}
      {activeTab === 'security' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '640px' }}>
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
              Authentication & Credentials
            </h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Enforce strong cryptographic session guards and password entropy
            </p>

            <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  placeholder="Enter current password"
                  className="glass-input"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                  New Secure Password (min 8 chars)
                </label>
                <input
                  type="password"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  placeholder="Enter new strong password"
                  className="glass-input"
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="submit" className="btn-primary">
                  Update Password
                </button>
              </div>
            </form>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>Two-Factor Authentication (2FA)</h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Require TOTP code verification on unfamiliar devices</p>
            </div>
            <button
              onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
              className={twoFactorEnabled ? 'btn-primary' : 'btn-glass'}
              style={{ fontSize: '0.8rem', padding: '0.45rem 1rem' }}
            >
              {twoFactorEnabled ? 'Enabled (Active)' : 'Enable 2FA'}
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Connected Banks */}
      {activeTab === 'accounts' && (
        <div className="glass-panel" style={{ padding: '2rem', maxWidth: '720px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>Connected Financial Feeds</h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Account Aggregator consent frameworks & sandbox synchronizers
              </p>
            </div>
            <button onClick={onOpenBankSync} className="btn-primary" style={{ fontSize: '0.78rem', padding: '0.45rem 0.95rem' }}>
              <RefreshCw size={13} /> Sync All Feeds
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {accounts.map(acc => (
              <div 
                key={acc.id}
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>{acc.name}</h4>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: '0.6rem', marginTop: '2px' }}>
                    <span>{acc.accountNumberMasked}</span>
                    <span>•</span>
                    <span>Status: {acc.syncStatus}</span>
                    <span>•</span>
                    <span>Last Synced: {acc.lastSynced}</span>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 800, color: 'var(--brand-red)', fontFamily: 'var(--font-mono)' }}>
                    ₹{acc.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                  <button
                    onClick={() => {
                      setSavedNotice(`Consent revoked for ${acc.bankName}. Feeds disconnected.`);
                      setTimeout(() => setSavedNotice(null), 3000);
                    }}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#f87171',
                      fontSize: '0.72rem',
                      cursor: 'pointer',
                      marginTop: '4px'
                    }}
                  >
                    Revoke Consent
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Privacy */}
      {activeTab === 'privacy' && (
        <div className="glass-panel" style={{ padding: '2rem', maxWidth: '640px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            Data Privacy & Sovereignty
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.5 }}>
            In compliance with Indian Digital Personal Data Protection (DPDP) standards, you hold sovereign control over your financial records.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ padding: '1rem', borderRadius: 'var(--radius-md)', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)' }}>Export Complete Data Archive</h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '4px 0 0.75rem' }}>
                Download all your historical transactions, budgets, and conversation metadata in machine-readable JSON format.
              </p>
              <button 
                onClick={() => {
                  setSavedNotice('Personal Data Archive prepared and downloaded.');
                  setTimeout(() => setSavedNotice(null), 3000);
                }}
                className="btn-glass"
                style={{ fontSize: '0.78rem', padding: '0.45rem 0.95rem' }}
              >
                <Download size={14} /> Request JSON Archive
              </button>
            </div>

            <div style={{ padding: '1rem', borderRadius: 'var(--radius-md)', background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#f87171' }}>Account Deletion & Data Purge</h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '4px 0 0.75rem' }}>
                Permanently purge all financial ledger entries, linked bank tokens, and identity records.
              </p>
              <button 
                onClick={() => {
                  alert('Account deletion confirmed. All demo records purged.');
                }}
                style={{
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  color: '#f87171',
                  borderRadius: 'var(--radius-pill)',
                  padding: '0.45rem 0.95rem',
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                <Trash2 size={13} style={{ display: 'inline', marginRight: '4px' }} /> Purge Account & Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
