import React, { useState } from 'react';
import { 
  ShieldAlert, Users, Server, Activity, 
  Search, ShieldCheck, Terminal
} from 'lucide-react';
import { ResponsiveContainer, XAxis, YAxis, Tooltip, AreaChart, Area } from 'recharts';

interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  status: 'ACTIVE' | 'SUSPENDED';
  joinedDate: string;
  linkedAccountsCount: number;
}

export const AdminDashboardPage: React.FC = () => {
  const [activeAdminTab, setActiveAdminTab] = useState<'overview' | 'users' | 'bank_health' | 'ai_telemetry' | 'audit_logs'>('overview');
  const [userSearch, setUserSearch] = useState('');
  
  const [usersList, setUsersList] = useState<AdminUserRecord[]>([
    {
      id: 'usr_001',
      name: 'ujjwal dubey',
      email: 'ujjwaldubey29aug@gmail.com',
      role: 'USER',
      status: 'ACTIVE',
      joinedDate: '15 Jan 2024',
      linkedAccountsCount: 3
    },
    {
      id: 'usr_002',
      name: 'Ananya Deshmukh',
      email: 'ujjwaldubey29aug@gmail.com',
      role: 'USER',
      status: 'ACTIVE',
      joinedDate: '02 Feb 2024',
      linkedAccountsCount: 2
    },
    {
      id: 'usr_003',
      name: 'Rohan Mehra',
      email: 'rohan.mehra@corporate.in',
      role: 'USER',
      status: 'SUSPENDED',
      joinedDate: '11 Mar 2024',
      linkedAccountsCount: 1
    },
    {
      id: 'adm_001',
      name: 'ujjwal dubey (Admin)',
      email: 'admin@arthshakti.in',
      role: 'ADMIN',
      status: 'ACTIVE',
      joinedDate: '01 Nov 2023',
      linkedAccountsCount: 0
    }
  ]);

  const auditLogs = [
    { id: 'log_1', timestamp: 'Today, 13:20:12', actor: 'system_scheduler', event: 'Bank Feed Sync: Completed batch of 14,200 transactions', severity: 'INFO' },
    { id: 'log_2', timestamp: 'Today, 12:45:30', actor: 'priya.sen@arthshakti.in', event: 'Admin Session: Role permission policy verified', severity: 'INFO' },
    { id: 'log_3', timestamp: 'Yesterday, 19:12:04', actor: 'auth_service', event: 'Failed login attempt threshold exceeded for IP 103.21.x.x', severity: 'WARN' },
    { id: 'log_4', timestamp: '19 Oct 2026, 08:30:15', actor: 'account_aggregator', event: 'Bank Sandbox Healthcheck: Latency spike HDFC node (380ms)', severity: 'WARN' }
  ];

  const toggleUserStatus = (id: string) => {
    setUsersList(prev => prev.map(u => {
      if (u.id === id) {
        const nextStatus = u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
        return { ...u, status: nextStatus };
      }
      return u;
    }));
  };

  const toggleUserRole = (id: string) => {
    setUsersList(prev => prev.map(u => {
      if (u.id === id) {
        const nextRole = u.role === 'USER' ? 'ADMIN' : 'USER';
        return { ...u, role: nextRole };
      }
      return u;
    }));
  };

  const apiTelemetryData = [
    { hour: '00:00', requests: 4200, latency: 120 },
    { hour: '04:00', requests: 1800, latency: 95 },
    { hour: '08:00', requests: 12500, latency: 160 },
    { hour: '12:00', requests: 28400, latency: 195 },
    { hour: '16:00', requests: 22100, latency: 175 },
    { hour: '20:00', requests: 19800, latency: 140 }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>
      {/* Admin Title & Privacy Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
              ArthShakti Administration Console
            </h2>
            <span className="badge badge-warning" style={{ fontSize: '0.72rem' }}>
              Tier-1 Security Clearance
            </span>
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Platform operations, account aggregator health, AI token consumption, and security audits
          </p>
        </div>
      </div>

      {/* Mandatory Privacy Rule Enforcement Notice */}
      <div style={{
        padding: '0.9rem 1.25rem',
        borderRadius: 'var(--radius-md)',
        background: 'rgba(245, 158, 11, 0.08)',
        border: '1px solid rgba(245, 158, 11, 0.25)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        fontSize: '0.78rem',
        color: '#fef3c7'
      }}>
        <ShieldAlert size={18} style={{ color: '#f59e0b', flexShrink: 0 }} />
        <span>
          <strong>Privacy Boundary Enforced:</strong> Administrators do not have access to individual users' personal transaction descriptions, bank credentials, or private Arth AI chats. All telemetry displayed consists of aggregated platform statistics and compliance audit logs.
        </span>
      </div>

      {/* Admin Subnav */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        borderBottom: '1px solid var(--border-glass)',
        paddingBottom: '0.5rem',
        overflowX: 'auto'
      }}>
        {[
          { id: 'overview', label: 'Platform Telemetry', icon: Activity },
          { id: 'users', label: 'User Directory', icon: Users },
          { id: 'bank_health', label: 'Bank Connectors', icon: Server },
          { id: 'ai_telemetry', label: 'Arth AI Service', icon: Terminal },
          { id: 'audit_logs', label: 'Security & Audit Logs', icon: ShieldCheck }
        ].map(tab => {
          const isActive = activeAdminTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveAdminTab(tab.id as any)}
              className={isActive ? 'btn-glass btn-glass-active' : 'btn-glass'}
              style={{ fontSize: '0.82rem', padding: '0.45rem 0.95rem' }}
            >
              <Icon size={14} style={{ color: isActive ? 'var(--brand-red)' : 'inherit' }} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 1. Overview / Telemetry Tab */}
      {activeAdminTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Key Operational Metrics */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem'
          }}>
            <div className="glass-panel" style={{ padding: '1.25rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Registered Users</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', marginTop: '2px' }}>
                14,820
              </div>
              <div style={{ fontSize: '0.72rem', color: '#10b981', marginTop: '4px' }}>
                +840 new this week (+6.2%)
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.25rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Active Daily Sessions</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--brand-red)', fontFamily: 'var(--font-display)', marginTop: '2px' }}>
                9,410
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                63.5% DAU/MAU retention
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.25rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Tracked Financial Volume</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', marginTop: '2px' }}>
                ₹128.4 Cr
              </div>
              <div style={{ fontSize: '0.72rem', color: '#10b981', marginTop: '4px' }}>
                Across verified accounts
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.25rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Core System Uptime</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#10b981', fontFamily: 'var(--font-display)', marginTop: '2px' }}>
                99.98%
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Zero P0 incidents in 45 days
              </div>
            </div>
          </div>

          {/* Traffic Volume Chart */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              Platform Throughput & Request Load (24 Hours)
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Aggregated API Gateway hits and response latency
            </p>

            <div style={{ width: '100%', height: '220px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={apiTelemetryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="hour" stroke="rgba(150, 120, 90, 0.2)" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis stroke="rgba(150, 120, 90, 0.2)" tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--surface-card)', border: '1px solid var(--border-glass-hover)', borderRadius: '8px', color: 'var(--text-primary)' }}
                  />
                  <Area type="monotone" dataKey="requests" stroke="var(--brand-red)" fill="rgba(193, 18, 31, 0.10)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 2. User Directory Tab */}
      {activeAdminTab === 'users' && (
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>User Account Management</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Authorize roles, review linked account counts, and toggle suspension status</p>
            </div>

            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search user name or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="glass-input"
                style={{ paddingLeft: '2.2rem', fontSize: '0.8rem', width: '220px' }}
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-muted)', fontSize: '0.72rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '0.75rem 1rem' }}>User / Identity</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Role</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Linked Banks</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Joined Date</th>
                  <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Account Status</th>
                  <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Admin Controls</th>
                </tr>
              </thead>
              <tbody>
                {usersList
                  .filter(u => u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase()))
                  .map(user => (
                    <tr key={user.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{user.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{user.email}</div>
                      </td>

                      <td style={{ padding: '0.85rem 1rem' }}>
                        <button
                          onClick={() => toggleUserRole(user.id)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            textAlign: 'left'
                          }}
                        >
                          <span className={`badge ${user.role === 'ADMIN' ? 'badge-warning' : 'badge-verified'}`}>
                            {user.role} (click to toggle)
                          </span>
                        </button>
                      </td>

                      <td style={{ padding: '0.85rem 1rem', color: 'var(--text-secondary)' }}>
                        {user.linkedAccountsCount} Feeds Connected
                      </td>

                      <td style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                        {user.joinedDate}
                      </td>

                      <td style={{ padding: '0.85rem 1rem', textAlign: 'center' }}>
                        <span className={`badge ${user.status === 'ACTIVE' ? 'badge-income' : 'badge-expense'}`}>
                          {user.status}
                        </span>
                      </td>

                      <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                        <button
                          onClick={() => toggleUserStatus(user.id)}
                          className="btn-glass"
                          style={{
                            fontSize: '0.75rem',
                            padding: '0.35rem 0.75rem',
                            color: user.status === 'ACTIVE' ? '#f87171' : '#10b981'
                          }}
                        >
                          {user.status === 'ACTIVE' ? 'Suspend' : 'Reactivate'}
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Bank Connectors Health Tab */}
      {activeAdminTab === 'bank_health' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              Bank-Data Provider Gateway Status
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Live connection metrics, average ping, synchronization success rates across partner banks
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
              {[
                { name: 'HDFC Bank Node', latency: '142ms', success: '99.9%', status: 'OPERATIONAL' },
                { name: 'ICICI Bank Node', latency: '128ms', success: '99.8%', status: 'OPERATIONAL' },
                { name: 'State Bank of India (SBI)', latency: '210ms', success: '98.7%', status: 'OPERATIONAL' },
                { name: 'Zerodha Broking Adapter', latency: '95ms', success: '100%', status: 'OPERATIONAL' }
              ].map(node => (
                <div key={node.name} style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>{node.name}</h4>
                    <span className="badge badge-income" style={{ fontSize: '0.65rem' }}>{node.status}</span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                    <span>Latency: <strong style={{ color: 'var(--brand-red)' }}>{node.latency}</strong></span>
                    <span>Success: <strong style={{ color: '#10b981' }}>{node.success}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. AI Service Telemetry Tab */}
      {activeAdminTab === 'ai_telemetry' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              Arth AI Inference Telemetry & Token Efficiency
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Monitoring read-only financial tool executions and response generation times
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Avg Inference Latency</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--brand-red)', fontFamily: 'var(--font-mono)' }}>340 ms</div>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Cache Hit Ratio</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#10b981', fontFamily: 'var(--font-mono)' }}>84.2%</div>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Model Failure Rate</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>0.02%</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Security & Audit Logs Tab */}
      {activeAdminTab === 'audit_logs' && (
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
            System Audit Trail & Security Events
          </h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Immutable administrative operations record for compliance inspection
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {auditLogs.map(l => (
              <div 
                key={l.id}
                style={{
                  padding: '0.85rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(0, 0, 0, 0.04)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.8rem',
                  flexWrap: 'wrap',
                  gap: '0.5rem'
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{l.event}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Actor: <span style={{ color: 'var(--brand-red)' }}>{l.actor}</span>
                  </div>
                </div>

                <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <span className={`badge ${l.severity === 'WARN' ? 'badge-warning' : 'badge-verified'}`}>
                    {l.severity}
                  </span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{l.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
