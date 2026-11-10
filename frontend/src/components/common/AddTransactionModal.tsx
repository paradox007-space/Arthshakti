import React, { useState } from 'react';
import { X, IndianRupee } from 'lucide-react';
import type { Transaction, TransactionType, PaymentMethod } from '../../types';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTransaction: (tx: Omit<Transaction, 'id' | 'status' | 'isImported'>) => void;
  accounts: string[];
}

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  isOpen,
  onClose,
  onAddTransaction,
  accounts
}) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [category, setCategory] = useState('Food & Dining');
  const [account, setAccount] = useState(accounts[0] || 'HDFC Corporate Salary');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  if (!isOpen) return null;

  const categories = [
    'Food & Dining',
    'Shopping',
    'Utilities & Bills',
    'Travel & Commute',
    'Healthcare & Fitness',
    'Salary',
    'Investment',
    'Miscellaneous'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!description.trim()) {
      newErrors.description = 'Description is required';
    }
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      newErrors.amount = 'Please enter a valid positive amount';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onAddTransaction({
      date: 'Just now',
      description: description.trim(),
      amount: parsedAmount,
      type,
      category,
      account,
      paymentMethod,
      notes: notes.trim() ? notes.trim() : undefined
    });

    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="glass-panel animate-slide-up"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '520px',
          padding: '2rem',
          background: 'var(--surface-card)',
          border: '1px solid var(--border-light)',
          boxShadow: 'var(--shadow-xl)',
          borderRadius: 'var(--radius-xl)',
          position: 'relative'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
              Add New Transaction
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Log a manual transaction to reconcile with your bank accounts
            </p>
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

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          {/* Type Toggle: Expense vs Income */}
          <div style={{
            display: 'flex',
            background: 'var(--surface-input)',
            padding: '4px',
            borderRadius: 'var(--radius-pill)',
            border: '1px solid var(--border-light)'
          }}>
            <button
              type="button"
              onClick={() => setType('EXPENSE')}
              style={{
                flex: 1,
                padding: '0.55rem',
                borderRadius: 'var(--radius-pill)',
                border: 'none',
                background: type === 'EXPENSE' ? 'var(--danger-bg)' : 'transparent',
                color: type === 'EXPENSE' ? 'var(--danger)' : 'var(--text-secondary)',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              Expense (-)
            </button>
            <button
              type="button"
              onClick={() => setType('INCOME')}
              style={{
                flex: 1,
                padding: '0.55rem',
                borderRadius: 'var(--radius-pill)',
                border: 'none',
                background: type === 'INCOME' ? 'var(--success-bg)' : 'transparent',
                color: type === 'INCOME' ? 'var(--success)' : 'var(--text-secondary)',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              Income (+)
            </button>
          </div>

          {/* Amount Input with INR symbol */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
              Amount (₹ INR) *
            </label>
            <div style={{ position: 'relative' }}>
              <IndianRupee size={17} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--brand-red)' }} />
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (errors.amount) setErrors({ ...errors, amount: '' });
                }}
                className="glass-input"
                style={{ paddingLeft: '2.5rem', fontSize: '1.1rem', fontWeight: 600, fontFamily: 'var(--font-mono)' }}
              />
            </div>
            {errors.amount && (
              <span style={{ fontSize: '0.75rem', color: '#f87171', marginTop: '4px', display: 'block' }}>
                {errors.amount}
              </span>
            )}
          </div>

          {/* Description */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
              Description / Merchant *
            </label>
            <input
              type="text"
              placeholder="e.g. Swiggy delivery, Metro pass, TCS Salary"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors({ ...errors, description: '' });
              }}
              className="glass-input"
            />
            {errors.description && (
              <span style={{ fontSize: '0.75rem', color: '#f87171', marginTop: '4px', display: 'block' }}>
                {errors.description}
              </span>
            )}
          </div>

          {/* Category & Payment Method in 2-cols */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="glass-input"
                style={{ cursor: 'pointer' }}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="glass-input"
                style={{ cursor: 'pointer' }}
              >
                <option value="UPI">UPI (GPay / PhonePe)</option>
                <option value="NET_BANKING">Net Banking (NEFT/IMPS)</option>
                <option value="CREDIT_CARD">Credit Card</option>
                <option value="DEBIT_CARD">Debit Card</option>
                <option value="AUTO_DEBIT">Auto Debit / SIP</option>
                <option value="CASH">Cash</option>
              </select>
            </div>
          </div>

          {/* Account Selection */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
              Associated Bank Account
            </label>
            <select
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              className="glass-input"
              style={{ cursor: 'pointer' }}
            >
              {accounts.map((acc) => (
                <option key={acc} value={acc}>
                  {acc}
                </option>
              ))}
            </select>
          </div>

          {/* Notes (Optional) */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
              Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Dinner with college friends, Tax deduction claim"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="glass-input"
            />
          </div>

          {/* Submit & Cancel Buttons */}
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn-glass"
              style={{ padding: '0.65rem 1.25rem' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              style={{ padding: '0.65rem 1.5rem' }}
            >
              Save Transaction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
