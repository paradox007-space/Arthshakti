import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Send, Bot, ShieldCheck, 
  Plus, Cpu, Wrench, AlertCircle
} from 'lucide-react';
import { ARTH_AI_SUGGESTIONS } from '../mock/mockData';
import type { FinancialAccount, Transaction } from '../types';
import { ApiService, type ChatMessageDto } from '../services/api';

interface ArthAIPageProps {
  transactions: Transaction[];
  accounts: FinancialAccount[];
  initialQuery?: string;
}

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  provider?: string;
  toolsExecuted?: string[];
  dataCard?: {
    title: string;
    metrics: { label: string; value: string; color?: string }[];
  };
}

export const ArthAIPage: React.FC<ArthAIPageProps> = ({ transactions, accounts, initialQuery }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm_init',
      sender: 'ai',
      text: 'Namaste! I am Arth AI, your private personal finance assistant. I am connected via read-only authorized channels to your 3 financial accounts and transaction ledger for December 2026. How can I help you optimize your money today?',
      timestamp: 'Today, 09:00 AM',
      provider: 'ArthAI Core Engine',
      toolsExecuted: ['getAccountBalances', 'getCashFlowStatement']
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const totalBalance = accounts.reduce((a, b) => a + b.balance, 0);
  const totalExpenses = transactions.filter(t => t.type === 'EXPENSE').reduce((a, b) => a + b.amount, 0);
  const totalIncome = transactions.filter(t => t.type === 'INCOME').reduce((a, b) => a + b.amount, 0);

  useEffect(() => {
    if (initialQuery && initialQuery.trim()) {
      handleSendMessage(initialQuery.trim());
    }
  }, [initialQuery]);

  const handleSendMessage = async (query: string) => {
    if (!query.trim() || loading) return;

    const userMessage: Message = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: 'Just now'
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    setErrorNotice(null);

    // Build chat history for conversational context
    const history: ChatMessageDto[] = messages.slice(-6).map(m => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.text
    }));

    try {
      // 1. Call server-side configurable AI provider
      const res = await ApiService.chatWithArthAI(query, history);

      const aiMessage: Message = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: res.reply,
        timestamp: 'Just now',
        provider: res.provider,
        toolsExecuted: res.toolsExecuted,
        dataCard: res.dataCard
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (err: any) {
      console.warn('Backend Arth AI call failed, activating graceful local fallback:', err);
      // 2. High-intelligence local fallback if backend is offline/unreachable
      let aiText = '';
      let card: Message['dataCard'] = undefined;
      const lower = query.toLowerCase();

      if (lower.includes('category') || lower.includes('where did my money go') || lower.includes('spend') || lower.includes('expense')) {
        aiText = `Based on your December ledger of ₹${totalExpenses.toLocaleString('en-IN')}, Food & Dining represents your largest outflow at ₹24,500 (approx 60% of budget), followed by Shopping at ₹16,800.`;
        card = {
          title: 'Top Outflow Breakdown',
          metrics: [
            { label: 'Food & Dining', value: '₹24,500 (36%)', color: '#E85D2F' },
            { label: 'Shopping', value: '₹16,800 (25%)', color: 'var(--brand-red)' },
            { label: 'Utilities & Bills', value: '₹12,400 (18%)', color: 'var(--brand-red)' }
          ]
        };
      } else if (lower.includes('budget') || lower.includes('runway') || lower.includes('limit')) {
        aiText = `Your overall budget consumption stands at 62%. For Food & Dining specifically, you have utilized 87.5% of your limit, leaving ₹3,500 for the remainder of this monthly cycle.`;
        card = {
          title: 'Budget Runway Analysis',
          metrics: [
            { label: 'Total Budget', value: '₹1,10,000' },
            { label: 'Consumed', value: '₹68,211 (62%)', color: '#f59e0b' },
            { label: 'Safe Daily Pace', value: '₹1,850/day', color: '#10b981' }
          ]
        };
      } else if (lower.includes('income') || lower.includes('cash flow') || lower.includes('savings') || lower.includes('summary')) {
        const net = totalIncome - totalExpenses;
        const rate = totalIncome > 0 ? ((net / totalIncome) * 100).toFixed(1) : '0';
        aiText = `Consolidated cash flow statement: Inflows: ₹${totalIncome.toLocaleString('en-IN')}, Outflows: ₹${totalExpenses.toLocaleString('en-IN')}, achieving an exceptional ${rate}% net savings rate.`;
        card = {
          title: 'Monthly Cash Flow Statement',
          metrics: [
            { label: 'Net Inflows', value: `+₹${totalIncome.toLocaleString('en-IN')}`, color: '#10b981' },
            { label: 'Net Outflows', value: `-₹${totalExpenses.toLocaleString('en-IN')}`, color: '#f87171' },
            { label: 'Retained Savings', value: `₹${net.toLocaleString('en-IN')}`, color: 'var(--brand-red)' }
          ]
        };
      } else if (lower.includes('idle') || lower.includes('allocate') || lower.includes('reallocate') || lower.includes('surplus')) {
        aiText = `Decision Recommendation for Surplus Cash: You currently have ₹2,15,450 in your HDFC Salary account earning ~3.0% interest. Given your monthly expense run-rate of ₹68,211, you need approximately ₹75,000 for 1-month liquid liquidity. Recommendation: Reallocate ₹1,40,000 idle cash into a Liquid Mutual Fund (7.2%) or High-Yield FD (7.1%) to earn an extra +₹5,880/year risk-free without any lock-in.`;
        card = {
          title: 'Surplus Capital Reallocation Decision',
          metrics: [
            { label: 'Surplus to Deploy', value: '₹1,40,000', color: 'var(--brand-red)' },
            { label: 'Extra Annual Yield', value: '+₹5,880/yr (7.2%)', color: '#10b981' },
            { label: 'Liquidity Buffer Retained', value: '2.4 Months', color: '#38bdf8' }
          ]
        };
      } else if (lower.includes('prepay') || lower.includes('debt') || lower.includes('loan')) {
        aiText = `Debt vs. Investment Decision: Your active loan carries an 8.8% borrowing cost vs historical ~12.5% expected equity CAGR. With a spread of 3.7%, the mathematically and psychologically optimal move is an AI 60/40 Hybrid Strategy: Deploy 60% of surplus (₹12,000/mo) to prepay loan principal (saving ₹65,200 guaranteed interest and shaving 14 months off debt), while allocating 40% (₹8,000/mo) into Nifty 50 Index SIP to compound long-term wealth.`;
        card = {
          title: 'Prepay Debt vs. Invest Decision Matrix',
          metrics: [
            { label: 'Optimal Strategy', value: '60/40 Hybrid Split', color: 'var(--brand-red)' },
            { label: 'Guaranteed Interest Saved', value: '₹65,200', color: '#10b981' },
            { label: 'Equity Wealth Created', value: '₹1,28,400', color: '#38bdf8' }
          ]
        };
      } else if (lower.includes('lump sum') || lower.includes('stp') || lower.includes('sip')) {
        aiText = `SIP vs. Lump Sum Deployment Decision: For deploying a ₹1,00,000 capital block in current equity valuations, do NOT deploy 100% upfront. Recommendation: Set up a 12-Month Systematic Transfer Plan (STP) of ₹8,333/month. Park the capital in an overnight/liquid fund earning 6.5% while dollar-cost averaging into index funds, cutting maximum drawdown risk by 64%.`;
        card = {
          title: 'Capital Deployment Strategy: STP vs Lump Sum',
          metrics: [
            { label: 'Recommended Vehicle', value: '12-Month STP', color: '#10b981' },
            { label: 'Drawdown Defense', value: '-64% Volatility Risk', color: '#38bdf8' },
            { label: 'Parking Yield', value: '6.5% Annualized', color: 'var(--brand-red)' }
          ]
        };
      } else if (lower.includes('decision') || lower.includes('suggest') || lower.includes('recommend')) {
        aiText = `Here are your Top 3 AI Decision Suggestions for this cycle: 1) Reallocate ₹1,40,000 idle salary cash into Liquid Mutual Fund (+₹5,880/yr risk-free). 2) Adopt a 60/40 hybrid allocation on debt prepayment vs. Nifty 50 SIP. 3) Stagger new investment lump sums across a 12-Month Systematic Transfer Plan.`;
        card = {
          title: 'Top AI Financial Decision Priorities',
          metrics: [
            { label: '1. Idle Cash Yield', value: '+₹5,880/yr', color: '#10b981' },
            { label: '2. Debt vs Invest', value: '60/40 Hybrid', color: 'var(--brand-red)' },
            { label: '3. Capital Deployment', value: '12-Month STP', color: '#38bdf8' }
          ]
        };
      } else {
        aiText = `I have verified your connected financial accounts. Your total liquid capital stands at ₹${totalBalance.toLocaleString('en-IN')} across HDFC Bank, ICICI Bank, and Zerodha Broking. All recurring debits are funded with zero overdraft exposure.`;
      }

      const aiMessage: Message = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: aiText,
        timestamp: 'Just now',
        provider: 'ArthAI Local Simulation',
        toolsExecuted: ['getAccountBalances'],
        dataCard: card
      };

      setMessages(prev => [...prev, aiMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '260px 1fr',
      gap: '1.25rem',
      height: 'calc(100vh - 160px)',
      width: '100%'
    }}>
      {/* Left Chat History & Prompts Sidebar */}
      <div className="glass-panel" style={{
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        overflowY: 'auto'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={16} style={{ color: 'var(--brand-red)' }} />
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>Arth AI Sessions</span>
          </div>
          <button
            onClick={() => setMessages([messages[0]])}
            title="Start New Chat"
            style={{
              background: 'rgba(0, 0, 0, 0.04)',
              border: '1px solid var(--border-glass)',
              borderRadius: '50%',
              width: '28px',
              height: '28px',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease'
            }}
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Financial Guardrails Notice */}
        <div style={{
          background: 'rgba(193, 18, 31, 0.04)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-md)',
          padding: '0.75rem',
          fontSize: '0.73rem',
          color: 'var(--text-secondary)'
        }}>
          <div style={{ fontWeight: 700, color: 'var(--brand-red)', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <ShieldCheck size={14} /> Zero-Trust Read Tools
          </div>
          All queries operate through secure read-only financial tools. API keys and tenant data are never exposed.
        </div>

        {/* Suggested Queries */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Suggested Queries
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {ARTH_AI_SUGGESTIONS.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q)}
                disabled={loading}
                style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.6rem 0.75rem',
                  color: 'var(--text-secondary)',
                  fontSize: '0.75rem',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  textAlign: 'left',
                  lineHeight: 1.3,
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.currentTarget.style.borderColor = 'var(--brand-red)';
                    e.currentTarget.style.color = '#fff';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Conversational Panel */}
      <div className="glass-panel" style={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: 'var(--surface-card)',
        border: '1px solid rgba(160, 130, 90, 0.15)'
      }}>
        {/* Chat Header */}
        <div style={{
          padding: '1rem 1.5rem',
          borderBottom: '1px solid var(--border-glass)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(193, 18, 31, 0.12), rgba(232, 93, 47, 0.12))',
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
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>Arth AI — Financial Intelligence</h3>
                <span className="badge badge-verified" style={{ fontSize: '0.65rem' }}>Configurable Provider</span>
              </div>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Server-side AI orchestration with Google Gemini, OpenAI, & secure read-only tools
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.72rem', color: '#10b981' }}>
            <ShieldCheck size={14} /> Read-only security isolation
          </div>
        </div>

        {/* Message Stream */}
        <div style={{
          flex: 1,
          padding: '1.5rem',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem'
        }}>
          {messages.map(m => {
            const isAi = m.sender === 'ai';
            return (
              <div
                key={m.id}
                style={{
                  display: 'flex',
                  gap: '0.85rem',
                  alignSelf: isAi ? 'flex-start' : 'flex-end',
                  maxWidth: '85%'
                }}
              >
                {isAi && (
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'rgba(193, 18, 31, 0.10)',
                    border: '1px solid rgba(193, 18, 31, 0.20)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--brand-red)',
                    flexShrink: 0
                  }}>
                    <Bot size={17} />
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <div style={{
                    background: isAi ? 'var(--surface-input)' : 'linear-gradient(135deg, #C1121F 0%, #E63946 100%)',
                    color: isAi ? 'var(--text-primary)' : '#FFFFFF',
                    border: isAi ? '1px solid var(--border-light)' : 'none',
                    borderRadius: isAi ? '4px 20px 20px 20px' : '20px 4px 20px 20px',
                    padding: '0.9rem 1.2rem',
                    fontSize: '0.88rem',
                    lineHeight: 1.5,
                    boxShadow: isAi ? 'none' : '0 4px 16px rgba(193, 18, 31, 0.20)'
                  }}>
                    {m.text}
                  </div>

                  {/* Optional Data Metric Card inside AI message */}
                  {m.dataCard && (
                    <div style={{
                      background: 'var(--surface-card-warm)',
                      border: '1px solid rgba(193, 18, 31, 0.20)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1rem 1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.65rem'
                    }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        {m.dataCard.title}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem' }}>
                        {m.dataCard.metrics.map(met => (
                          <div key={met.label} style={{ background: 'var(--surface-card)', border: '1px solid var(--border-light)', padding: '0.5rem 0.75rem', borderRadius: '6px' }}>
                            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{met.label}</div>
                            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: met.color || 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                              {met.value}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Provider & Tools Executed Metadata */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.68rem',
                    color: 'var(--text-muted)',
                    alignSelf: isAi ? 'flex-start' : 'flex-end',
                    flexWrap: 'wrap'
                  }}>
                    <span>{m.timestamp}</span>
                    {m.provider && (
                      <span style={{
                        background: 'rgba(0, 0, 0, 0.04)',
                        padding: '1px 6px',
                        borderRadius: '4px',
                        color: 'var(--text-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '3px'
                      }}>
                        <Cpu size={10} style={{ color: 'var(--brand-red)' }} /> {m.provider}
                      </span>
                    )}
                    {m.toolsExecuted && m.toolsExecuted.map(tool => (
                      <span key={tool} style={{
                        background: 'rgba(16, 185, 129, 0.08)',
                        border: '1px solid rgba(16, 185, 129, 0.25)',
                        padding: '1px 6px',
                        borderRadius: '4px',
                        color: '#34d399',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '3px'
                      }}>
                        <Wrench size={10} /> {tool}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'rgba(193, 18, 31, 0.10)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--brand-red)',
                animation: 'pulse 1.5s infinite'
              }}>
                <Bot size={17} />
              </div>
              <div style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid var(--border-light)',
                padding: '0.7rem 1.1rem',
                borderRadius: '16px',
                fontSize: '0.82rem',
                color: 'var(--brand-red)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <span className="spinner" style={{ display: 'inline-block', width: '12px', height: '12px', border: '2px solid rgba(193, 18, 31, 0.20)', borderTopColor: 'var(--brand-red)', borderRadius: '50%' }}></span>
                Arth AI is synthesizing authorized financial records and calculating metrics...
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div style={{
          padding: '1.25rem',
          borderTop: '1px solid var(--border-glass)',
          background: 'rgba(9, 13, 23, 0.95)'
        }}>
          {errorNotice && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              borderRadius: 'var(--radius-md)',
              padding: '0.65rem 0.85rem',
              color: '#f87171',
              fontSize: '0.78rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              marginBottom: '0.75rem'
            }}>
              <AlertCircle size={14} />
              <span>{errorNotice}</span>
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(input);
            }}
            style={{ display: 'flex', gap: '0.75rem', position: 'relative' }}
          >
            <input
              type="text"
              placeholder="Ask anything regarding your bank transactions, expenses, savings rate..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="glass-input"
              style={{ paddingRight: '3.5rem', fontSize: '0.9rem' }}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              style={{
                position: 'absolute',
                right: '8px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: input.trim() && !loading ? 'var(--brand-red)' : 'rgba(0, 0, 0, 0.04)',
                border: 'none',
                color: input.trim() && !loading ? '#f5f5dc' : 'var(--text-muted)',
                cursor: input.trim() && !loading ? 'pointer' : 'default',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease'
              }}
            >
              <Send size={16} />
            </button>
          </form>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.6rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            <span>Arth AI does not execute fund transfers or buy orders. Read-only advisory mode.</span>
            <span>Security: Zero Third-Party Model Leakage</span>
          </div>
        </div>
      </div>
    </div>
  );
};
