import React, { useState } from 'react';
import { 
  Sparkles, TrendingUp, Scale, Coins, ArrowRight, 
  ShieldCheck, CheckCircle2, Sliders, Info, Zap, AlertCircle
} from 'lucide-react';

interface AiDecisionAdvisorProps {
  totalBalance: number;
  monthlyExpenses: number;
  onOpenArthAI: (query?: string) => void;
}

type DecisionType = 'IDLE_CASH' | 'DEBT_VS_INVEST' | 'SIP_VS_LUMPSUM';

interface DecisionRecommendation {
  id: string;
  type: DecisionType;
  badge: string;
  badgeColor: string;
  title: string;
  scenario: string;
  recommendation: string;
  alphaBenefit: string;
  riskRating: 'Very Low' | 'Low' | 'Moderate' | 'Balanced';
  confidenceScore: number;
}

export const AiDecisionAdvisor: React.FC<AiDecisionAdvisorProps> = ({
  totalBalance,
  monthlyExpenses,
  onOpenArthAI
}) => {
  const [activeTab, setActiveTab] = useState<DecisionType>('IDLE_CASH');
  const [savedSuccessMessage, setSavedSuccessMessage] = useState<string | null>(null);

  // -------------------------------------------------------------
  // SIMULATOR STATE 1: Idle Cash Reallocation
  // -------------------------------------------------------------
  const [idleAmount, setIdleAmount] = useState<number>(140000);
  type TargetAssetType = 'LIQUID_FUND' | 'MULTI_ASSET' | 'HIGH_YIELD_FD' | 'INDEX_SIP';
  const [targetAsset, setTargetAsset] = useState<TargetAssetType>('LIQUID_FUND');
  const [idleHorizonYears, setIdleHorizonYears] = useState<number>(1);

  const assetYields: Record<TargetAssetType, { label: string; rate: number; risk: string }> = {
    LIQUID_FUND: { label: 'Liquid Debt Mutual Fund', rate: 7.2, risk: 'Very Low' },
    HIGH_YIELD_FD: { label: 'Scheduled Bank Fixed Deposit', rate: 7.1, risk: 'Negligible' },
    MULTI_ASSET: { label: 'Multi-Asset Allocation Fund', rate: 10.5, risk: 'Moderate' },
    INDEX_SIP: { label: 'Nifty 50 Index Fund', rate: 12.5, risk: 'Market' }
  };

  // Calculations for Idle Cash
  const currentSavingsRate = 3.0; // Standard savings account interest in India
  const currentAnnualYield = (idleAmount * currentSavingsRate) / 100;
  const newSelectedRate = assetYields[targetAsset].rate;
  const newAnnualYield = (idleAmount * newSelectedRate) / 100;
  const netExtraGainAnnual = Math.round(newAnnualYield - currentAnnualYield);
  const retainedCashInSalary = totalBalance - idleAmount;
  const emergencyMonthsRunway = monthlyExpenses > 0 ? (retainedCashInSalary / monthlyExpenses).toFixed(1) : '3.0';

  // -------------------------------------------------------------
  // SIMULATOR STATE 2: Prepay Debt vs Invest
  // -------------------------------------------------------------
  const [debtBalance, setDebtBalance] = useState<number>(450000);
  const [debtInterestRate, setDebtInterestRate] = useState<number>(8.8);
  const [expectedEquityCagr, setExpectedEquityCagr] = useState<number>(12.5);
  const [monthlySurplusAllocation, setMonthlySurplusAllocation] = useState<number>(20000);
  const [debtTenureMonths, setDebtTenureMonths] = useState<number>(36);

  // Calculations for Debt vs Invest
  // Strategy A: 100% Prepay Debt (Extra allocation directly pays principal)
  const interestSavedPrepay = Math.round((monthlySurplusAllocation * debtTenureMonths * (debtInterestRate / 100)) * 0.52);
  const tenureShortenedMonths = Math.min(24, Math.round((monthlySurplusAllocation * debtTenureMonths) / (debtBalance / debtTenureMonths * 2)));

  // Strategy B: 100% Invest in Equity SIP (Compound monthly)
  const monthlyRateInvest = (expectedEquityCagr / 100) / 12;
  const investedCorpus = Math.round(
    monthlySurplusAllocation * ((Math.pow(1 + monthlyRateInvest, debtTenureMonths) - 1) / monthlyRateInvest) * (1 + monthlyRateInvest)
  );
  const totalPrincipalInvested = monthlySurplusAllocation * debtTenureMonths;
  const wealthGainInvest = investedCorpus - totalPrincipalInvested;

  // Strategy C: AI Balanced 60/40 Split
  const hybridInterestSaved = Math.round(interestSavedPrepay * 0.6);
  const hybridWealthGain = Math.round(wealthGainInvest * 0.4);

  // -------------------------------------------------------------
  // SIMULATOR STATE 3: SIP vs Lump Sum Deployment
  // -------------------------------------------------------------
  const [lumpSumAmount, setLumpSumAmount] = useState<number>(100000);
  const [investmentYears, setInvestmentYears] = useState<number>(5);
  const [expectedCagr, setExpectedCagr] = useState<number>(12.0);

  // Lump sum FV
  const lumpSumProjected = Math.round(lumpSumAmount * Math.pow(1 + expectedCagr / 100, investmentYears));
  // 12-Month STP (Staggered over 12 months, earning 6.5% on idle liquid cash while moving to equity)
  const stpProjected = Math.round(
    (lumpSumAmount * 0.96) * Math.pow(1 + expectedCagr / 100, investmentYears) + (lumpSumAmount * 0.04 * (6.5 / 100) * 1)
  );

  // Recommendations data
  const recommendations: DecisionRecommendation[] = [
    {
      id: 'rec_1',
      type: 'IDLE_CASH',
      badge: 'Surplus Alpha (+₹5,880/yr)',
      badgeColor: '#10b981',
      title: 'Idle Cash Reallocation Opportunity',
      scenario: '₹1,40,000 idle cash in HDFC Corporate Salary Account earning just 3.0% interest.',
      recommendation: 'Retain ₹75,450 for liquid emergency runway (~1.1 months). Reallocate ₹1,40,000 into a Liquid Mutual Fund (7.2%) or ICICI High-Yield FD (7.1%).',
      alphaBenefit: '+₹5,880/year risk-free extra income without locking funds.',
      riskRating: 'Very Low',
      confidenceScore: 94
    },
    {
      id: 'rec_2',
      type: 'DEBT_VS_INVEST',
      badge: 'Hybrid Strategy Recommended',
      badgeColor: 'var(--brand-red)',
      title: 'Prepay 8.8% Loan vs. Nifty 50 Equity SIP',
      scenario: 'Loan borrowing cost is 8.8% vs historical 12.5% expected equity compounding.',
      recommendation: 'Adopt a 60/40 Split: Prepay ₹12,000/mo to shave ~14 months off debt tenure, while investing ₹8,000/mo in Nifty 50 index to capture market compounding.',
      alphaBenefit: 'Saves ₹65,000+ guaranteed interest + builds ₹1.28L equity corpus.',
      riskRating: 'Balanced',
      confidenceScore: 91
    },
    {
      id: 'rec_3',
      type: 'SIP_VS_LUMPSUM',
      badge: 'Drawdown Defense',
      badgeColor: '#E85D2F',
      title: 'Deploying ₹1,00,000: STP vs. Single Lump Sum',
      scenario: 'Deploying lump sum capital at current Nifty 50 valuations.',
      recommendation: 'Do NOT deploy 100% upfront. Park in an Overnight/Liquid fund and trigger a 12-Month Systematic Transfer Plan (STP) of ₹8,333/month.',
      alphaBenefit: 'Smooths market drawdown volatility while earning 6.8% on parked cash.',
      riskRating: 'Low',
      confidenceScore: 88
    }
  ];

  const handleSelectCard = (type: DecisionType) => {
    setActiveTab(type);
    const element = document.getElementById('decision-simulator-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSaveDecision = () => {
    let msg = '';
    if (activeTab === 'IDLE_CASH') {
      msg = `Decision Saved: Reallocating ₹${idleAmount.toLocaleString('en-IN')} to ${assetYields[targetAsset].label}. Expecting +₹${netExtraGainAnnual.toLocaleString('en-IN')}/year.`;
    } else if (activeTab === 'DEBT_VS_INVEST') {
      msg = `Decision Saved: 60/40 Hybrid Plan applied. ₹${(monthlySurplusAllocation * 0.6).toLocaleString('en-IN')}/mo to loan prepayment & ₹${(monthlySurplusAllocation * 0.4).toLocaleString('en-IN')}/mo to equity SIP.`;
    } else {
      msg = `Decision Saved: 12-Month STP strategy registered for ₹${lumpSumAmount.toLocaleString('en-IN')} over ${investmentYears} years.`;
    }
    setSavedSuccessMessage(msg);
    setTimeout(() => setSavedSuccessMessage(null), 5000);
  };

  const handleConsultAiWithDecision = () => {
    let query = '';
    if (activeTab === 'IDLE_CASH') {
      query = `I have ₹${idleAmount.toLocaleString('en-IN')} idle cash in my savings account. Should I reallocate it to ${assetYields[targetAsset].label} or keep it as liquid buffer?`;
    } else if (activeTab === 'DEBT_VS_INVEST') {
      query = `Should I prepay my ${debtInterestRate}% loan or invest my monthly surplus of ₹${monthlySurplusAllocation.toLocaleString('en-IN')} into an equity SIP at ${expectedEquityCagr}%?`;
    } else {
      query = `Should I invest ₹${lumpSumAmount.toLocaleString('en-IN')} as a single lump sum or through a 12-month STP into equity index funds?`;
    }
    onOpenArthAI(query);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', width: '100%' }}>
      {/* SECTION HEADER */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
        gap: '0.75rem',
        padding: '0.25rem 0.25rem 0'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, rgba(193, 18, 31, 0.15), rgba(232, 93, 47, 0.15))',
            border: '1px solid rgba(193, 18, 31, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--brand-red)'
          }}>
            <Sparkles size={20} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                AI Financial Decision Advisor
              </h3>
              <span style={{
                background: 'rgba(22, 163, 74, 0.12)',
                color: '#16A34A',
                border: '1px solid rgba(22, 163, 74, 0.25)',
                padding: '0.15rem 0.55rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.72rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#16A34A' }} />
                Real-Time Portfolio Intelligence
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '2px 0 0' }}>
              Actionable AI suggestions for idle cash yield, debt payoff vs. investing, and systematic capital deployment.
            </p>
          </div>
        </div>

        <button
          onClick={() => onOpenArthAI('Give me your top 3 financial decision suggestions based on my current balances and cash flow.')}
          className="btn-glass"
          style={{
            fontSize: '0.78rem',
            padding: '0.45rem 0.95rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: 'rgba(255, 255, 255, 0.8)',
            border: '1px solid var(--border-medium)'
          }}
        >
          <Zap size={14} style={{ color: 'var(--brand-red)' }} />
          Ask Arth AI Full Audit
        </button>
      </div>

      {/* FEEDBACK TOAST */}
      {savedSuccessMessage && (
        <div style={{
          background: 'rgba(22, 163, 74, 0.10)',
          border: '1px solid rgba(22, 163, 74, 0.3)',
          borderRadius: 'var(--radius-md)',
          padding: '0.8rem 1.2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          color: '#15803d',
          fontSize: '0.85rem',
          fontWeight: 600,
          animation: 'fadeIn 0.2s ease forwards'
        }}>
          <CheckCircle2 size={18} />
          <span>{savedSuccessMessage}</span>
        </div>
      )}

      {/* 1. VISUAL DECISION CARDS ROW */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '1rem'
      }}>
        {recommendations.map((rec) => {
          const isSelected = activeTab === rec.type;
          return (
            <div
              key={rec.id}
              onClick={() => handleSelectCard(rec.type)}
              className="glass-panel glass-panel-interactive"
              style={{
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                cursor: 'pointer',
                borderRadius: 'var(--radius-lg)',
                border: isSelected ? '2px solid var(--brand-red)' : '1px solid var(--border-light)',
                background: isSelected ? 'linear-gradient(180deg, #FFFFFF 0%, #FFF5F5 100%)' : 'var(--surface-card)',
                boxShadow: isSelected ? '0 8px 24px rgba(193, 18, 31, 0.12)' : 'var(--shadow-sm)',
                transition: 'all 0.2s ease',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {isSelected && (
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '4px',
                  background: 'linear-gradient(90deg, var(--brand-red), var(--brand-orange))'
                }} />
              )}

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    color: rec.badgeColor,
                    background: `${rec.badgeColor}15`,
                    border: `1px solid ${rec.badgeColor}30`,
                    padding: '0.2rem 0.55rem',
                    borderRadius: 'var(--radius-pill)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.03em'
                  }}>
                    {rec.badge}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    <span>{rec.confidenceScore}% Confidence</span>
                  </div>
                </div>

                <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.4rem', lineHeight: 1.3 }}>
                  {rec.title}
                </h4>

                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', lineHeight: 1.45 }}>
                  {rec.recommendation}
                </p>
              </div>

              <div style={{
                marginTop: '0.75rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid rgba(0, 0, 0, 0.05)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Financial Alpha</span>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#16A34A' }}>
                    {rec.alphaBenefit}
                  </span>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  color: isSelected ? 'var(--brand-red)' : 'var(--text-muted)',
                  fontSize: '0.75rem',
                  fontWeight: 700
                }}>
                  <span>{isSelected ? 'Simulating' : 'Simulate'}</span>
                  <ArrowRight size={13} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. INTERACTIVE DECISION SIMULATOR SANDBOX */}
      <div 
        id="decision-simulator-section"
        className="glass-panel" 
        style={{
          padding: '1.5rem',
          borderRadius: 'var(--radius-xl)',
          background: 'var(--surface-card)',
          border: '1px solid rgba(193, 18, 31, 0.18)',
          boxShadow: 'var(--shadow-md)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem'
        }}
      >
        {/* Simulator Navigation Tabs */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          borderBottom: '1px solid var(--border-light)',
          paddingBottom: '0.85rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sliders size={18} style={{ color: 'var(--brand-red)' }} />
            <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              Decision Sandbox & Scenario Simulator
            </h4>
          </div>

          {/* Tab Selector */}
          <div style={{
            display: 'flex',
            background: 'var(--surface-input)',
            padding: '0.25rem',
            borderRadius: 'var(--radius-pill)',
            border: '1px solid var(--border-light)'
          }}>
            <button
              onClick={() => setActiveTab('IDLE_CASH')}
              style={{
                padding: '0.4rem 0.85rem',
                borderRadius: 'var(--radius-pill)',
                border: 'none',
                background: activeTab === 'IDLE_CASH' ? 'var(--brand-red)' : 'transparent',
                color: activeTab === 'IDLE_CASH' ? '#FFFFFF' : 'var(--text-secondary)',
                fontSize: '0.76rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                transition: 'all 0.15s ease'
              }}
            >
              <Coins size={13} />
              Idle Cash Optimizer
            </button>

            <button
              onClick={() => setActiveTab('DEBT_VS_INVEST')}
              style={{
                padding: '0.4rem 0.85rem',
                borderRadius: 'var(--radius-pill)',
                border: 'none',
                background: activeTab === 'DEBT_VS_INVEST' ? 'var(--brand-red)' : 'transparent',
                color: activeTab === 'DEBT_VS_INVEST' ? '#FFFFFF' : 'var(--text-secondary)',
                fontSize: '0.76rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                transition: 'all 0.15s ease'
              }}
            >
              <Scale size={13} />
              Prepay Debt vs. Invest
            </button>

            <button
              onClick={() => setActiveTab('SIP_VS_LUMPSUM')}
              style={{
                padding: '0.4rem 0.85rem',
                borderRadius: 'var(--radius-pill)',
                border: 'none',
                background: activeTab === 'SIP_VS_LUMPSUM' ? 'var(--brand-red)' : 'transparent',
                color: activeTab === 'SIP_VS_LUMPSUM' ? '#FFFFFF' : 'var(--text-secondary)',
                fontSize: '0.76rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                transition: 'all 0.15s ease'
              }}
            >
              <TrendingUp size={13} />
              SIP vs. Lump Sum
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* SIMULATOR 1: IDLE CASH REALLOCATOR                             */}
        {/* ============================================================== */}
        {activeTab === 'IDLE_CASH' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', alignItems: 'center' }}>
            {/* Input Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Surplus Cash to Reallocate
                  </label>
                  <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--brand-red)', fontFamily: 'var(--font-mono)' }}>
                    ₹{idleAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <input
                  type="range"
                  min={10000}
                  max={Math.max(200000, totalBalance - 30000)}
                  step={5000}
                  value={idleAmount}
                  onChange={(e) => setIdleAmount(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--brand-red)', cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  <span>₹10,000</span>
                  <span>Max Liquid: ₹{(totalBalance - 30000).toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: '0.4rem' }}>
                  Target Deployment Vehicle
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  {(Object.keys(assetYields) as Array<keyof typeof assetYields>).map(key => {
                    const item = assetYields[key];
                    const isPicked = targetAsset === key;
                    return (
                      <button
                        key={key}
                        onClick={() => setTargetAsset(key)}
                        style={{
                          padding: '0.55rem 0.65rem',
                          borderRadius: 'var(--radius-sm)',
                          border: isPicked ? '1.5px solid var(--brand-red)' : '1px solid var(--border-light)',
                          background: isPicked ? 'rgba(193, 18, 31, 0.05)' : 'var(--surface-input)',
                          textAlign: 'left',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '2px',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: isPicked ? 'var(--brand-red)' : 'var(--text-primary)' }}>
                          {item.label}
                        </span>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          <span>Yield: {item.rate}%</span>
                          <span style={{ color: isPicked ? 'var(--brand-red)' : '#10b981', fontWeight: 600 }}>{item.risk}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: '0.4rem' }}>
                  Simulation Horizon: {idleHorizonYears} Year{idleHorizonYears > 1 ? 's' : ''}
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {[1, 2, 3, 5].map(yrs => (
                    <button
                      key={yrs}
                      onClick={() => setIdleHorizonYears(yrs)}
                      style={{
                        flex: 1,
                        padding: '0.35rem 0.6rem',
                        borderRadius: 'var(--radius-pill)',
                        border: '1px solid var(--border-light)',
                        background: idleHorizonYears === yrs ? '#1A1A1A' : 'var(--surface-input)',
                        color: idleHorizonYears === yrs ? '#FFFFFF' : 'var(--text-secondary)',
                        fontSize: '0.74rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {yrs} Yr{yrs > 1 ? 's' : ''}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Visual Decision Breakdown */}
            <div style={{
              background: 'linear-gradient(145deg, #FDF9F7 0%, #FFFFFF 100%)',
              border: '1px solid var(--border-red)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--brand-red)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Live Impact Analysis
                </span>
                <span style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: '#16A34A',
                  background: 'rgba(22, 163, 74, 0.1)',
                  padding: '0.15rem 0.5rem',
                  borderRadius: 'var(--radius-pill)'
                }}>
                  ✅ Low Risk Alpha
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div style={{ background: '#FFFFFF', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Status Quo (3% Savings)</div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                    ₹{Math.round(currentAnnualYield * idleHorizonYears).toLocaleString('en-IN')}
                  </div>
                </div>

                <div style={{ background: '#FFFFFF', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(193, 18, 31, 0.2)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--brand-red)', fontWeight: 600 }}>Optimized ({newSelectedRate}%)</div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#16A34A', fontFamily: 'var(--font-mono)' }}>
                    ₹{Math.round(newAnnualYield * idleHorizonYears).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Net Extra Cash Callout */}
              <div style={{
                background: 'linear-gradient(135deg, rgba(22, 163, 74, 0.08), rgba(22, 163, 74, 0.14))',
                borderRadius: 'var(--radius-md)',
                padding: '0.85rem 1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#15803d', fontWeight: 600 }}>Net Risk-Free Extra Cash Gain</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#16A34A', fontFamily: 'var(--font-mono)' }}>
                    +₹{(netExtraGainAnnual * idleHorizonYears).toLocaleString('en-IN')}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Emergency Runway</div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {emergencyMonthsRunway} Months
                  </div>
                </div>
              </div>

              {/* AI Recommendation Summary */}
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4, display: 'flex', gap: '0.4rem', alignItems: 'flex-start' }}>
                <ShieldCheck size={16} style={{ color: '#16A34A', flexShrink: 0, marginTop: '2px' }} />
                <span>
                  <strong>Verdict:</strong> Safe to execute. Reallocating ₹{idleAmount.toLocaleString('en-IN')} leaves ₹{retainedCashInSalary.toLocaleString('en-IN')} in your salary account, protecting over {emergencyMonthsRunway} months of living expenses with zero overdraft risk.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* SIMULATOR 2: PREPAY DEBT VS INVEST                             */}
        {/* ============================================================== */}
        {activeTab === 'DEBT_VS_INVEST' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', alignItems: 'center' }}>
            {/* Input Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>
                    Loan Principal (₹)
                  </label>
                  <input
                    type="number"
                    value={debtBalance}
                    onChange={(e) => setDebtBalance(Number(e.target.value))}
                    className="glass-input"
                    style={{ width: '100%', fontSize: '0.82rem', padding: '0.45rem 0.65rem' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>
                    Loan Rate (%)
                  </label>
                  <input
                    type="number"
                    step={0.1}
                    value={debtInterestRate}
                    onChange={(e) => setDebtInterestRate(Number(e.target.value))}
                    className="glass-input"
                    style={{ width: '100%', fontSize: '0.82rem', padding: '0.45rem 0.65rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>
                    Expected Equity CAGR (%)
                  </label>
                  <input
                    type="number"
                    step={0.5}
                    value={expectedEquityCagr}
                    onChange={(e) => setExpectedEquityCagr(Number(e.target.value))}
                    className="glass-input"
                    style={{ width: '100%', fontSize: '0.82rem', padding: '0.45rem 0.65rem' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>
                    Monthly Surplus (₹)
                  </label>
                  <input
                    type="number"
                    step={1000}
                    value={monthlySurplusAllocation}
                    onChange={(e) => setMonthlySurplusAllocation(Number(e.target.value))}
                    className="glass-input"
                    style={{ width: '100%', fontSize: '0.82rem', padding: '0.45rem 0.65rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>
                  Remaining Tenure: {debtTenureMonths} Months ({Math.round(debtTenureMonths / 12 * 10) / 10} Yrs)
                </label>
                <input
                  type="range"
                  min={12}
                  max={84}
                  step={6}
                  value={debtTenureMonths}
                  onChange={(e) => setDebtTenureMonths(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--brand-red)', cursor: 'pointer' }}
                />
              </div>
            </div>

            {/* Comparison Cards Trio */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {/* Option A */}
              <div style={{
                background: '#FFFFFF',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-md)',
                padding: '0.85rem 1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Option A: 100% Prepay Debt</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Accelerates debt-free date by ~{tenureShortenedMonths} months
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Guaranteed Interest Saved</div>
                  <div style={{ fontSize: '1rem', fontWeight: 800, color: '#16A34A', fontFamily: 'var(--font-mono)' }}>
                    ₹{interestSavedPrepay.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Option B */}
              <div style={{
                background: '#FFFFFF',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-md)',
                padding: '0.85rem 1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Option B: 100% Invest in Equity SIP</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Total invested ₹{(monthlySurplusAllocation * debtTenureMonths).toLocaleString('en-IN')}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Projected Wealth Created</div>
                  <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--brand-red)', fontFamily: 'var(--font-mono)' }}>
                    ₹{investedCorpus.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Option C: AI Recommended */}
              <div style={{
                background: 'linear-gradient(135deg, rgba(193, 18, 31, 0.05), rgba(232, 93, 47, 0.08))',
                border: '1.5px solid var(--brand-red)',
                borderRadius: 'var(--radius-md)',
                padding: '0.85rem 1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--brand-red)', textTransform: 'uppercase' }}>
                    ★ AI Recommended 60/40 Hybrid
                  </span>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-primary)', fontWeight: 600, marginTop: '2px' }}>
                    ₹{(monthlySurplusAllocation * 0.6).toLocaleString('en-IN')} Prepay + ₹{(monthlySurplusAllocation * 0.4).toLocaleString('en-IN')} SIP
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Combined Value Generated</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 900, color: '#16A34A', fontFamily: 'var(--font-mono)' }}>
                    ₹{(hybridInterestSaved + hybridWealthGain).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Decision Verdict Rule */}
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Info size={13} style={{ color: 'var(--brand-red)' }} />
                <span>
                  {debtInterestRate >= 10 
                    ? 'Debt rate is high (≥10%). Immediate prepayment offers guaranteed double-digit risk-free return.' 
                    : debtInterestRate <= 7.5 
                      ? 'Debt rate is low (≤7.5%). Equity spread heavily favors investing surplus into mutual funds.' 
                      : 'Spread between loan cost (8.8%) and equity (12.5%) makes a 60/40 hybrid approach optimal for peace of mind + wealth.'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* SIMULATOR 3: SIP VS LUMP SUM                                   */}
        {/* ============================================================== */}
        {activeTab === 'SIP_VS_LUMPSUM' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', alignItems: 'center' }}>
            {/* Input Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Total Capital to Deploy
                  </label>
                  <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--brand-red)', fontFamily: 'var(--font-mono)' }}>
                    ₹{lumpSumAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <input
                  type="range"
                  min={25000}
                  max={500000}
                  step={25000}
                  value={lumpSumAmount}
                  onChange={(e) => setLumpSumAmount(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--brand-red)', cursor: 'pointer' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>
                    Horizon (Years)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={investmentYears}
                    onChange={(e) => setInvestmentYears(Number(e.target.value))}
                    className="glass-input"
                    style={{ width: '100%', fontSize: '0.82rem', padding: '0.45rem 0.65rem' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>
                    Expected Return (% CAGR)
                  </label>
                  <input
                    type="number"
                    step={0.5}
                    value={expectedCagr}
                    onChange={(e) => setExpectedCagr(Number(e.target.value))}
                    className="glass-input"
                    style={{ width: '100%', fontSize: '0.82rem', padding: '0.45rem 0.65rem' }}
                  />
                </div>
              </div>

              <div style={{
                background: 'rgba(0, 0, 0, 0.03)',
                padding: '0.75rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.76rem',
                color: 'var(--text-secondary)'
              }}>
                <strong>STP Execution Rule:</strong> Deploy ₹{(Math.round(lumpSumAmount / 12)).toLocaleString('en-IN')}/month over 12 months. Idle capital remains in liquid debt fund earning 6.5%.
              </div>
            </div>

            {/* Comparison Side-by-Side */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              {/* Lump Sum Card */}
              <div style={{
                background: '#FFFFFF',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem'
              }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Option A: 100% Lump Sum
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                  ₹{lumpSumProjected.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#D97706', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <AlertCircle size={13} /> Drawdown Risk: High
                </div>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', margin: 0 }}>
                  High vulnerability to immediate market correction if invested at peak.
                </p>
              </div>

              {/* 12-Month STP Card */}
              <div style={{
                background: 'linear-gradient(145deg, #FDF9F7 0%, #FFFFFF 100%)',
                border: '1.5px solid #16A34A',
                borderRadius: 'var(--radius-lg)',
                padding: '1.1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#16A34A', textTransform: 'uppercase' }}>
                    Option B: 12-Mo STP
                  </span>
                  <span style={{ fontSize: '0.65rem', background: '#16A34A', color: '#FFF', padding: '0.1rem 0.4rem', borderRadius: 'var(--radius-pill)', fontWeight: 700 }}>
                    AI PICK
                  </span>
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#16A34A', fontFamily: 'var(--font-mono)' }}>
                  ₹{stpProjected.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#16A34A', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <ShieldCheck size={13} /> Drawdown Risk: Low
                </div>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Smooths purchase price across 12 market cycles while compounding idle balance.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Controls Footer */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          borderTop: '1px solid var(--border-light)',
          paddingTop: '1rem',
          marginTop: '0.25rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <ShieldCheck size={15} style={{ color: '#16A34A' }} />
            <span>Read-only simulation. Changes do not alter bank balances until authorized.</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <button
              onClick={handleSaveDecision}
              className="btn-glass"
              style={{ fontSize: '0.78rem', padding: '0.5rem 1rem' }}
            >
              Save Strategy Plan
            </button>

            <button
              onClick={handleConsultAiWithDecision}
              className="btn-primary"
              style={{
                fontSize: '0.78rem',
                padding: '0.5rem 1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}
            >
              <Sparkles size={14} />
              Consult Arth AI on this Decision
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
