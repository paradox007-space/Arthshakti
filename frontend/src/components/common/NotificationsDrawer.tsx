import React from 'react';
import { X, Bell, AlertTriangle, CheckCircle2, Info, CheckCheck } from 'lucide-react';
import type { NotificationItem } from '../../types';

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAllRead
}) => {
  if (!isOpen) return null;

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'WARNING':
        return <AlertTriangle size={16} style={{ color: '#f59e0b' }} />;
      case 'SUCCESS':
        return <CheckCircle2 size={16} style={{ color: '#10b981' }} />;
      case 'ALERT':
        return <AlertTriangle size={16} style={{ color: '#ef4444' }} />;
      default:
        return <Info size={16} style={{ color: 'var(--brand-red)' }} />;
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ justifyContent: 'flex-end', padding: 0 }}>
      <div 
        className="glass-panel"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '400px',
          height: '100vh',
          borderRadius: '24px 0 0 24px',
          background: 'var(--surface-card)',
          borderLeft: '1px solid var(--border-light)',
          display: 'flex',
          flexDirection: 'column',
          padding: '1.5rem',
          boxShadow: '-10px 0 35px rgba(0, 0, 0, 0.7)',
          animation: 'slideUp 0.2s ease forwards'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border-glass)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Bell size={18} style={{ color: 'var(--brand-red)' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Notifications</h3>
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

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.85rem 0' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            {notifications.filter(n => !n.read).length} unread updates
          </span>
          <button
            onClick={onMarkAllRead}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--brand-red)',
              fontSize: '0.76rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <CheckCheck size={14} /> Mark all read
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingRight: '4px' }}>
          {notifications.map((n) => (
            <div 
              key={n.id}
              style={{
                padding: '0.85rem',
                borderRadius: 'var(--radius-md)',
                background: n.read ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.04)',
                border: n.read ? '1px solid var(--border-light)' : '1px solid rgba(193, 18, 31, 0.25)',
                display: 'flex',
                gap: '0.75rem'
              }}
            >
              <div style={{ marginTop: '2px' }}>{getIcon(n.type)}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>
                  {n.title}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {n.message}
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                  {n.timestamp}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
