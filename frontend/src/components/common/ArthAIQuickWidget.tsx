import React, { useState } from 'react';
import { X, Sparkles, Send, Bot, ShieldCheck } from 'lucide-react';
import { ARTH_AI_SUGGESTIONS } from '../../mock/mockData';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  highlightData?: { [key: string]: string | number };
}

interface ArthAIQuickWidgetProps {
  isOpen: boolean;
  onClose: () => void;
  monthlyExpenses: number;
  monthlyIncome: number;
  topCategory: { name: string; amount: number; percent: number };
}

export const ArthAIQuickWidget: React.FC<ArthAIQuickWidgetProps> = ({
  isOpen,
  onClose,
  monthlyExpenses,
  monthlyIncome,
  topCategory
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm_1',
      sender: 'ai',
      text: `Namaste Vikram! I am Arth AI, your intelligent financial assistant. I have reviewed your tracked records across your HDFC, ICICI, and Zerodha accounts for December 2026. How can I empower your financial decisions today?`,
      timestamp: 'Just now'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  if (!isOpen) return null;

  const handleAskQuestion = (question: string) => {
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: question,
      timestamp: 'Just now'
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      let reply = '';
      if (question.includes('Where did my money go') || question.includes('largest expense')) {
        reply = `This month, your total outflow was ₹${monthlyExpenses.toLocaleString('en-IN')}. Your largest expense category was ${topCategory.name} accounting for ₹${topCategory.amount.toLocaleString('en-IN')} (approx. ${topCategory.percent}% of budget). Next were Shopping (₹16,800) and Utilities & Subscriptions (₹12,400).`;
      } else if (question.includes('budget') || question.includes('spend within')) {
        const remaining = 28000 - 24500;
        reply = `You have utilized 62% of your overall monthly budget limit. For Food & Dining specifically, you have ₹${remaining.toLocaleString('en-IN')} remaining of your ₹28,000 threshold. With 10 days remaining in the cycle, you can comfortably spend up to ₹${Math.round(remaining / 10).toLocaleString('en-IN')}/day.`;
      } else if (question.includes('income') || question.includes('Compare') || question.includes('summary')) {
        const netSavings = monthlyIncome - monthlyExpenses;
        const savingsRate = ((netSavings / monthlyIncome) * 100).toFixed(1);
        reply = `Monthly Summary for December 2026: Total Income ₹${monthlyIncome.toLocaleString('en-IN')} vs Total Expenses ₹${monthlyExpenses.toLocaleString('en-IN')}. You saved ₹${netSavings.toLocaleString('en-IN')} representing a healthy ${savingsRate}% savings rate!`;
      } else {
        reply = `Based on your synchronized records, your tracked balance is ₹4,56,789 across 3 accounts. All recurring SIPs and utility debits have cleared smoothly without overdraft fees.`;
      }

      const aiMsg: ChatMessage = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: reply,
        timestamp: 'Just now'
      };

      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 850);
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ justifyContent: 'flex-end', padding: 0 }}>
      <div 
        className="glass-panel"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '460px',
          height: '100vh',
          borderRadius: '24px 0 0 24px',
          background: 'var(--surface-card)',
          borderLeft: '1px solid var(--border-light)',
          display: 'flex',
          flexDirection: 'column',
          padding: '1.25rem',
          boxShadow: '-15px 0 45px rgba(0, 0, 0, 0.85)',
          animation: 'slideUp 0.22s ease forwards'
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border-glass)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(193, 18, 31, 0.15), rgba(232, 93, 47, 0.15))',
              border: '1px solid rgba(193, 18, 31, 0.30)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--brand-red)'
            }}>
              <Sparkles size={18} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>Arth AI</h3>
                <span className="badge badge-verified" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>
                  Read-Only Financial Assistant
                </span>
              </div>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Authorized real-time insights from your bank ledger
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

        {/* Suggested Prompts / Chips */}
        <div style={{ padding: '0.75rem 0', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Suggested Questions:
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {ARTH_AI_SUGGESTIONS.slice(0, 3).map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleAskQuestion(s)}
                style={{
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.09)',
                  borderRadius: 'var(--radius-pill)',
                  padding: '0.3rem 0.65rem',
                  fontSize: '0.72rem',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--brand-red)';
                  e.currentTarget.style.color = '#fff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.09)';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Message Stream */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem',
          padding: '0.5rem 0.25rem 0.5rem 0'
        }}>
          {messages.map((m) => {
            const isAi = m.sender === 'ai';
            return (
              <div 
                key={m.id}
                style={{
                  display: 'flex',
                  gap: '0.6rem',
                  alignSelf: isAi ? 'flex-start' : 'flex-end',
                  maxWidth: '90%'
                }}
              >
                {isAi && (
                  <div style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'rgba(193, 18, 31, 0.10)',
                    border: '1px solid rgba(193, 18, 31, 0.20)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--brand-red)',
                    flexShrink: 0
                  }}>
                    <Bot size={15} />
                  </div>
                )}
                <div style={{
                  background: isAi ? 'rgba(255, 255, 255, 0.06)' : 'linear-gradient(135deg, #C1121F 0%, #E63946 100%)',
                  color: isAi ? 'var(--text-primary)' : '#FFFFFF',
                  border: isAi ? '1px solid rgba(193, 18, 31, 0.08)' : 'none',
                  borderRadius: isAi ? '4px 18px 18px 18px' : '18px 4px 18px 18px',
                  padding: '0.75rem 0.95rem',
                  fontSize: '0.82rem',
                  lineHeight: 1.45,
                  boxShadow: isAi ? 'none' : '0 4px 14px rgba(193, 18, 31, 0.20)'
                }}>
                  {m.text}
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
              <div style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'rgba(193, 18, 31, 0.10)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--brand-red)'
              }}>
                <Bot size={15} />
              </div>
              <div style={{
                background: 'rgba(0, 0, 0, 0.04)',
                padding: '0.6rem 0.9rem',
                borderRadius: '16px',
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                <span>Arth AI is analyzing your ledger...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '0.85rem' }}>
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              if (inputValue.trim()) {
                handleAskQuestion(inputValue.trim());
              }
            }}
            style={{ display: 'flex', gap: '0.5rem', position: 'relative' }}
          >
            <input
              type="text"
              placeholder="Ask Arth AI about your money..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="glass-input"
              style={{ paddingRight: '2.8rem', fontSize: '0.84rem' }}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              style={{
                position: 'absolute',
                right: '6px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: inputValue.trim() ? 'var(--brand-red)' : 'rgba(0, 0, 0, 0.04)',
                border: 'none',
                color: inputValue.trim() ? '#f5f5dc' : 'var(--text-muted)',
                cursor: inputValue.trim() ? 'pointer' : 'default',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s'
              }}
            >
              <Send size={14} />
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginTop: '0.5rem', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
            <ShieldCheck size={11} style={{ color: '#10b981' }} />
            <span>Read-only tools. No bank transfers or purchases permitted.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
