import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Send, Bot, ShieldCheck, 
  Plus, Cpu, Wrench, AlertCircle
} from 'lucide-react';
import { ARTH_AI_SUGGESTIONS } from '../mock/mockData';
import type { FinancialAccount, Transaction } from '../types';
import { ApiError, ApiService, type ChatMessageDto } from '../services/api';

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

export const ArthAIPage: React.FC<ArthAIPageProps> = ({ initialQuery }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm_init',
      sender: 'ai',
      text: 'Namaste! I am Arth AI, your financial assistant. Ask me about your recorded financial data, transactions, budgets, or savings.',
      timestamp: ''
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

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
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setErrorNotice('Your session has expired. Please sign in again to use Arth AI.');
      } else {
        setErrorNotice('Arth AI is temporarily unavailable. Your message was not answered. Please check your connection and try again.');
      }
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
