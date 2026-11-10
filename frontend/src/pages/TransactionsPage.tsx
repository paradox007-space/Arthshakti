import React, { useState } from 'react';
import { 
  Search, Plus, Trash2, Edit3, RefreshCw, ChevronLeft, ChevronRight
} from 'lucide-react';
import type { Transaction, FinancialAccount } from '../types';

interface TransactionsPageProps {
  transactions: Transaction[];
  accounts: FinancialAccount[];
  onAddTransaction: () => void;
  onDeleteTransaction: (id: string) => void;
  onEditTransaction: (tx: Transaction) => void;
  onOpenBankSync: () => void;
}

export const TransactionsPage: React.FC<TransactionsPageProps> = ({
  transactions,
  accounts,
  onAddTransaction,
  onDeleteTransaction,
  onEditTransaction,
  onOpenBankSync
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [accountFilter, setAccountFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const categories = [
    'All Categories',
    'Food & Dining',
    'Shopping',
    'Utilities & Bills',
    'Travel & Commute',
    'Healthcare & Fitness',
    'Salary',
    'Investment'
  ];

  // Filter logic
  const filtered = transactions.filter(tx => {
    if (typeFilter !== 'ALL' && tx.type !== typeFilter) return false;
    if (accountFilter !== 'ALL' && tx.account !== accountFilter) return false;
    if (categoryFilter !== 'ALL' && tx.category !== categoryFilter) return false;
    if (statusFilter === 'IMPORTED' && !tx.isImported) return false;
    if (statusFilter === 'MANUAL' && tx.isImported) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        tx.description.toLowerCase().includes(q) ||
        (tx.merchant && tx.merchant.toLowerCase().includes(q)) ||
        tx.category.toLowerCase().includes(q) ||
        tx.account.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const totalIncome = filtered.filter(t => t.type === 'INCOME').reduce((a, b) => a + b.amount, 0);
  const totalExpense = filtered.filter(t => t.type === 'EXPENSE').reduce((a, b) => a + b.amount, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>
      {/* Header & Quick Stats */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
            Transaction Ledger
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Unified view of bank-synchronized feeds and manual entries with duplicate reconciliation
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem' }}>
          <button 
            onClick={onOpenBankSync}
            className="btn-glass"
            style={{ fontSize: '0.82rem', padding: '0.55rem 1rem' }}
          >
            <RefreshCw size={14} /> Sync Bank Feeds
          </button>
          <button 
            onClick={onAddTransaction}
            className="btn-primary"
            style={{ fontSize: '0.82rem', padding: '0.55rem 1.1rem' }}
          >
            <Plus size={15} /> Log Transaction
          </button>
        </div>
      </div>

      {/* Summary Chips */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem'
      }}>
        <div className="glass-panel" style={{ padding: '1rem 1.25rem' }}>
          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Filtered Transactions</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
            {filtered.length} entries
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1rem 1.25rem' }}>
          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Filtered Income</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#10b981', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
            +₹{totalIncome.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1rem 1.25rem' }}>
          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Filtered Expenses</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#f87171', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
            -₹{totalExpense.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {/* Comprehensive Filter Bar */}
      <div className="glass-panel" style={{ padding: '1.25rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '0.85rem',
          alignItems: 'center'
        }}>
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search description, merchant..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="glass-input"
              style={{ paddingLeft: '2.4rem', fontSize: '0.82rem' }}
            />
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="glass-input"
              style={{ fontSize: '0.82rem', cursor: 'pointer' }}
            >
              <option value="ALL">All Types</option>
              <option value="EXPENSE">Expenses Only (-)</option>
              <option value="INCOME">Income Only (+)</option>
            </select>
          </div>

          {/* Account Filter */}
          <div>
            <select
              value={accountFilter}
              onChange={(e) => {
                setAccountFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="glass-input"
              style={{ fontSize: '0.82rem', cursor: 'pointer' }}
            >
              <option value="ALL">All Accounts</option>
              {accounts.map(acc => (
                <option key={acc.id} value={acc.name}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={categoryFilter === 'All Categories' ? 'ALL' : categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value === 'ALL' ? 'ALL' : e.target.value);
                setCurrentPage(1);
              }}
              className="glass-input"
              style={{ fontSize: '0.82rem', cursor: 'pointer' }}
            >
              <option value="ALL">All Categories</option>
              {categories.slice(1).map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="glass-input"
              style={{ fontSize: '0.82rem', cursor: 'pointer' }}
            >
              <option value="ALL">All Source Feeds</option>
              <option value="IMPORTED">Bank Synced Only</option>
              <option value="MANUAL">Manual Log Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="glass-panel" style={{ padding: '1.5rem', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-light)', fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                <th style={{ padding: '0.85rem 1rem' }}>Transaction / Merchant</th>
                <th style={{ padding: '0.85rem 1rem' }}>Category</th>
                <th style={{ padding: '0.85rem 1rem' }}>Account & Method</th>
                <th style={{ padding: '0.85rem 1rem' }}>Date & Timestamp</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Amount (₹)</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'center' }}>Sync Status</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    No transactions match your current filters.
                  </td>
                </tr>
              ) : (
                paginated.map(tx => {
                  const isIncome = tx.type === 'INCOME';
                  return (
                    <tr 
                      key={tx.id}
                      style={{ borderBottom: '1px solid var(--border-light)', transition: 'background-color 0.15s ease' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.02)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <td style={{ padding: '0.9rem 1rem' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.88rem' }}>
                          {tx.description}
                        </div>
                        {tx.merchant && (
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            Merchant: {tx.merchant}
                          </div>
                        )}
                        {tx.notes && (
                          <div style={{ fontSize: '0.7rem', color: 'var(--brand-red)', marginTop: '2px' }}>
                            Note: {tx.notes}
                          </div>
                        )}
                      </td>

                      <td style={{ padding: '0.9rem 1rem' }}>
                        <span style={{
                          padding: '0.2rem 0.6rem',
                          borderRadius: 'var(--radius-pill)',
                          background: 'rgba(0, 0, 0, 0.04)',
                          border: '1px solid var(--border-light)',
                          fontSize: '0.74rem',
                          color: 'var(--text-secondary)'
                        }}>
                          {tx.category}
                        </span>
                      </td>

                      <td style={{ padding: '0.9rem 1rem' }}>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>{tx.account}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{tx.paymentMethod}</div>
                      </td>

                      <td style={{ padding: '0.9rem 1rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {tx.date}
                      </td>

                      <td style={{ padding: '0.9rem 1rem', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                        <span style={{ color: isIncome ? '#16A34A' : 'var(--text-primary)', fontSize: '0.92rem' }}>
                          {isIncome ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </td>

                      <td style={{ padding: '0.9rem 1rem', textAlign: 'center' }}>
                        <span className={`badge ${tx.isImported ? 'badge-verified' : 'badge-income'}`}>
                          {tx.isImported ? 'Bank Synced' : 'Manual Entry'}
                        </span>
                      </td>

                      <td style={{ padding: '0.9rem 1rem', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center' }}>
                          <button
                            onClick={() => onEditTransaction(tx)}
                            title="Edit Transaction"
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: 'var(--text-secondary)',
                              cursor: 'pointer',
                              padding: '4px',
                              borderRadius: '4px'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--brand-red)'}
                            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            onClick={() => onDeleteTransaction(tx.id)}
                            title="Delete Transaction"
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: 'var(--text-secondary)',
                              cursor: 'pointer',
                              padding: '4px',
                              borderRadius: '4px'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
                            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '1.25rem',
          paddingTop: '1rem',
          borderTop: '1px solid var(--border-glass)',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filtered.length)} of {filtered.length} entries
          </span>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(p => p - 1)}
              className="btn-glass"
              style={{
                padding: '0.35rem 0.75rem',
                fontSize: '0.78rem',
                opacity: currentPage <= 1 ? 0.4 : 1,
                cursor: currentPage <= 1 ? 'not-allowed' : 'pointer'
              }}
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-primary)', fontWeight: 600, padding: '0 0.5rem' }}>
              Page {currentPage} of {totalPages}
            </span>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(p => p + 1)}
              className="btn-glass"
              style={{
                padding: '0.35rem 0.75rem',
                fontSize: '0.78rem',
                opacity: currentPage >= totalPages ? 0.4 : 1,
                cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer'
              }}
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
