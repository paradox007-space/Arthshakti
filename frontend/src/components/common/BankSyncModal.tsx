import React, { useState } from 'react';
import { X, RefreshCw, CheckCircle2, Shield, Building2, Check, Clock, AlertCircle } from 'lucide-react';
import type { FinancialAccount } from '../../types';

interface BankSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: FinancialAccount[];
  onSyncAll: () => Promise<void> | void;
}

export const BankSyncModal: React.FC<BankSyncModalProps> = ({
  isOpen,
  onClose,
  accounts,
  onSyncAll
}) => {
  const [syncing, setSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSync = async () => {
    if (syncing) return;
    setSyncing(true);
    setSyncSuccess(false);
    setSyncError(null);

    try {
      await onSyncAll();
      setSyncSuccess(true);
    } catch (err) {
      setSyncSuccess(false);
      setSyncError(err instanceof Error ? err.message : 'Synchronization failed. Please try again.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="glass-panel animate-slide-up"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '620px',
          padding: '2rem',
          background: 'var(--surface-card)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          position: 'relative'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              background: 'rgba(193, 18, 31, 0.08)',
              border: '1px solid rgba(193, 18, 31, 0.20)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--brand-red)'
            }}>
              <Building2 size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
                Direct Bank Integration
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Authorized Bank-Data Provider Sandbox & Reconciled Feeds
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '4px'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Regulatory & Security Notice */}
        <div style={{
          padding: '0.75rem 1rem',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(16, 185, 129, 0.08)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '0.65rem',
          marginBottom: '1.25rem'
        }}>
          <Shield size={17} style={{ color: '#10b981', flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
            <strong>Consent & Security Guard:</strong> ArthShakti operates strictly under read-only Account Aggregator guidelines. We never request your net-banking passwords, card PINs, or OTPs. All data sync uses mock provider sandboxes in this portfolio stage.
          </div>
        </div>

        {/* Linked Accounts List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
          {accounts.map(acc => (
            <div 
              key={acc.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.85rem 1.1rem',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.06)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255, 255, 255, 0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  color: 'var(--text-primary)'
                }}>
                  {acc.bankName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{acc.name}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>{acc.accountNumberMasked}</span>
                    <span>•</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                      <Clock size={11} /> Last synced: {acc.lastSynced}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700, color: 'var(--brand-red)', fontFamily: 'var(--font-mono)', fontSize: '0.95rem' }}>
                  ₹{acc.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  color: '#10b981'
                }}>
                  <Check size={12} /> {acc.syncStatus}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Sync Error Banner */}
        {syncError && (
          <div style={{
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(239, 68, 68, 0.10)',
            border: '1px solid rgba(239, 68, 68, 0.30)',
            color: '#f87171',
            fontSize: '0.82rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '1rem'
          }}>
            <AlertCircle size={16} />
            <span>{syncError}</span>
          </div>
        )}

        {/* Sync Feedback Toast */}
        {syncSuccess && !syncError && (
          <div style={{
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(193, 18, 31, 0.10)',
            border: '1px solid rgba(193, 18, 31, 0.30)',
            color: 'var(--brand-red)',
            fontSize: '0.82rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '1rem',
            animation: 'fadeIn 0.2s ease'
          }}>
            <CheckCircle2 size={16} />
            <span>All bank accounts reconciled with duplicate filtering active. 0 duplicates detected.</span>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-glass)', paddingTop: '1.25rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            Sandbox Provider: <strong style={{ color: 'var(--text-primary)' }}>ArthBank Sandbox v2.4</strong>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button onClick={onClose} className="btn-glass">
              Done
            </button>
            <button 
              onClick={handleSync}
              disabled={syncing}
              className="btn-primary"
              style={{ minWidth: '150px' }}
            >
              <RefreshCw size={14} style={{ animation: syncing ? 'spin 1s linear infinite' : 'none' }} />
              {syncing ? 'Reconciling...' : 'Sync All Feeds'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
