import React, { useState } from 'react';
import { Plus, Info } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

export interface InvestmentHolding {
  id: string;
  name: string;
  assetType: 'EQUITY_MF' | 'INDEX_ETF' | 'GOLD_SGB' | 'DIRECT_STOCK' | 'FIXED_DEPOSIT';
  quantity: number;
  averageBuyPrice: number;
  currentValuation: number;
  recordedDate: string;
  valuationSource: 'MANUAL_ENTRY' | 'DELAYED_FEED' | 'BANK_RECORD';
  folioOrSymbol: string;
}

const ADMIN_SAMPLE_HOLDINGS: InvestmentHolding[] = [
  {
    id: 'inv_1',
    name: 'Nippon India Nifty 50 Index Fund Direct-G',
    assetType: 'INDEX_ETF',
    quantity: 842.15,
    averageBuyPrice: 42.15,
    currentValuation: 45200.00,
    recordedDate: '20 Oct 2026',
    valuationSource: 'DELAYED_FEED',
    folioOrSymbol: 'FOLIO-88192-A'
  },
  {
    id: 'inv_2',
    name: 'Parag Parikh Flexi Cap Fund Direct-G',
    assetType: 'EQUITY_MF',
    quantity: 412.30,
    averageBuyPrice: 72.80,
    currentValuation: 36800.00,
    recordedDate: '19 Oct 2026',
    valuationSource: 'DELAYED_FEED',
    folioOrSymbol: 'FOLIO-44012-P'
  },
  {
    id: 'inv_3',
    name: 'Sovereign Gold Bond (SGB 2022-23 Series II)',
    assetType: 'GOLD_SGB',
    quantity: 3,
    averageBuyPrice: 5197.00,
    currentValuation: 18000.00,
    recordedDate: '15 Oct 2026',
    valuationSource: 'MANUAL_ENTRY',
    folioOrSymbol: 'RBI-SGB-2022'
  }
];

const ASSET_TYPE_META: Record<InvestmentHolding['assetType'], { label: string; color: string }> = {
  INDEX_ETF: { label: 'Index ETFs', color: 'var(--brand-red)' },
  EQUITY_MF: { label: 'Equity Mutual Funds', color: '#E85D2F' },
  GOLD_SGB: { label: 'Gold SGBs', color: '#f59e0b' },
  DIRECT_STOCK: { label: 'Direct Stocks', color: '#10b981' },
  FIXED_DEPOSIT: { label: 'Fixed Deposits', color: '#38bdf8' }
};

interface InvestmentsPageProps {
  isAdmin?: boolean;
}

export const InvestmentsPage: React.FC<InvestmentsPageProps> = ({ isAdmin = false }) => {
  const [holdings, setHoldings] = useState<InvestmentHolding[]>(() =>
    isAdmin ? ADMIN_SAMPLE_HOLDINGS : []
  );

  const [showAddModal, setShowAddModal] = useState(false);
  const [holdingName, setHoldingName] = useState('');
  const [holdingType, setHoldingType] = useState<InvestmentHolding['assetType']>('EQUITY_MF');
  const [holdingQty, setHoldingQty] = useState('');
  const [holdingBuyPrice, setHoldingBuyPrice] = useState('');
  const [holdingValuation, setHoldingValuation] = useState('');

  const totalInvested = holdings.reduce((a, b) => a + (b.quantity * b.averageBuyPrice), 0);
  const currentTotalValue = holdings.reduce((a, b) => a + b.currentValuation, 0);
  const totalPL = currentTotalValue - totalInvested;
  const plPercent = totalInvested > 0 ? ((totalPL / totalInvested) * 100).toFixed(1) : '0';

  const allocationMap = new Map<InvestmentHolding['assetType'], number>();
  for (const h of holdings) {
    allocationMap.set(h.assetType, (allocationMap.get(h.assetType) ?? 0) + h.currentValuation);
  }
  const allocationData = Array.from(allocationMap.entries()).map(([assetType, value]) => ({
    name: ASSET_TYPE_META[assetType].label,
    value,
    color: ASSET_TYPE_META[assetType].color
  }));

  const handleAddHolding = (e: React.FormEvent) => {
    e.preventDefault();
    if (holdingName && holdingQty && holdingBuyPrice) {
      const q = parseFloat(holdingQty) || 1;
      const bp = parseFloat(holdingBuyPrice) || 100;
      const cv = parseFloat(holdingValuation) || (q * bp);

      setHoldings(prev => [
        ...prev,
        {
          id: `inv_${Date.now()}`,
          name: holdingName,
          assetType: holdingType,
          quantity: q,
          averageBuyPrice: bp,
          currentValuation: cv,
          recordedDate: 'Today',
          valuationSource: 'MANUAL_ENTRY',
          folioOrSymbol: 'MANUAL-HOLD'
        }
      ]);

      setShowAddModal(false);
      setHoldingName('');
      setHoldingQty('');
      setHoldingBuyPrice('');
      setHoldingValuation('');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
            Investments & Assets
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Portfolio tracking with clearly demarcated manual valuations and delayed ledger feeds
          </p>
        </div>

        <button 
          onClick={() => setShowAddModal(true)}
          className="btn-primary"
          style={{ fontSize: '0.82rem', padding: '0.55rem 1.1rem' }}
        >
          <Plus size={15} /> Add Asset Holding
        </button>
      </div>

      {/* Disclaimers & Regulatory Transparency */}
      <div style={{
        padding: '0.85rem 1.25rem',
        borderRadius: 'var(--radius-md)',
        background: 'rgba(193, 18, 31, 0.05)',
        border: '1px solid rgba(193, 18, 31, 0.2)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        fontSize: '0.78rem',
        color: 'var(--text-secondary)'
      }}>
        <Info size={17} style={{ color: 'var(--brand-red)', flexShrink: 0 }} />
        <span>
          <strong>Valuation Integrity:</strong> ArthShakti tracks user-recorded purchase prices and delayed end-of-day NAVs. We do not provide real-time ticker feeds, market advisory, or guaranteed returns.
        </span>
      </div>

      {/* Metric Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
        gap: '1rem'
      }}>
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
            Current Recorded Value
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', marginTop: '3px' }}>
            ₹{currentTotalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Across {holdings.length} tracked assets
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
            Total Capital Invested
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', marginTop: '3px' }}>
            ₹{totalInvested.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Cost basis
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
            Unrealized Returns (P/L)
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: totalPL >= 0 ? '#10b981' : '#f87171', fontFamily: 'var(--font-display)', marginTop: '3px' }}>
            {totalPL >= 0 ? '+' : ''}₹{totalPL.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div style={{ fontSize: '0.75rem', color: totalPL >= 0 ? '#10b981' : '#f87171', marginTop: '4px', fontWeight: 600 }}>
            {totalPL >= 0 ? '+' : ''}{plPercent}% All-time Gain
          </div>
        </div>
      </div>

      {/* Main 2-Col Layout: Holdings Table & Allocation Pie */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
        {/* Holdings Table */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem' }}>
            Recorded Holdings
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {holdings.length === 0 ? (
              <div style={{
                padding: '2rem 1rem',
                textAlign: 'center',
                borderRadius: 'var(--radius-md)',
                border: '1px dashed var(--border-light)',
                color: 'var(--text-muted)',
                fontSize: '0.84rem'
              }}>
                No investment holdings recorded yet. Click &quot;Add Asset Holding&quot; to track holdings locally in this session.
              </div>
            ) : holdings.map(h => {
              const invested = h.quantity * h.averageBuyPrice;
              const pl = h.currentValuation - invested;
              const plPct = invested > 0 ? ((pl / invested) * 100).toFixed(1) : '0';

              return (
                <div 
                  key={h.id}
                  style={{
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.1rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div>
                      <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)' }}>{h.name}</h4>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', gap: '0.5rem', marginTop: '2px' }}>
                        <span>Units: {h.quantity.toFixed(2)}</span>
                        <span>•</span>
                        <span>Avg Cost: ₹{h.averageBuyPrice.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                        ₹{h.currentValuation.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: pl >= 0 ? '#10b981' : '#f87171', fontWeight: 600 }}>
                        {pl >= 0 ? '+' : ''}₹{pl.toLocaleString('en-IN')} ({pl >= 0 ? '+' : ''}{plPct}%)
                      </div>
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: '0.5rem',
                    borderTop: '1px solid rgba(255, 255, 255, 0.04)',
                    fontSize: '0.68rem',
                    color: 'var(--text-muted)'
                  }}>
                    <span className="badge badge-verified" style={{ fontSize: '0.65rem' }}>
                      {h.valuationSource === 'DELAYED_FEED' ? 'Delayed NAV' : 'Manual Entry'}
                    </span>
                    <span>Ref: {h.folioOrSymbol}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Portfolio Allocation Pie */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            Asset Allocation
          </h3>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Diversification breakdown across equities and physical gold
          </p>

          {allocationData.length === 0 ? (
            <div style={{
              height: '220px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              border: '1px dashed var(--border-light)',
              color: 'var(--text-muted)',
              fontSize: '0.82rem'
            }}>
              Add holdings to view your asset allocation breakdown.
            </div>
          ) : (
            <>
              <div style={{ width: '100%', height: '220px', position: 'relative' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={allocationData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={88}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {allocationData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(240, 235, 215, 0.8)" strokeWidth={2} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Valuation']}
                      contentStyle={{ backgroundColor: 'var(--surface-card)', border: '1px solid var(--border-glass-hover)', borderRadius: '8px', color: 'var(--text-primary)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1rem', borderTop: '1px solid rgba(0, 0, 0, 0.04)', paddingTop: '1rem' }}>
                {allocationData.map(item => (
                  <div key={item.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: item.color }} />
                      <span style={{ color: 'var(--text-secondary)' }}>{item.name}</span>
                    </div>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>
                      ₹{item.value.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add Holding Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div 
            className="glass-panel animate-slide-up"
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: '440px', padding: '2rem', background: 'var(--surface-card)', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-xl)', borderRadius: 'var(--radius-xl)' }}
          >
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
              Add Portfolio Holding
            </h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Enter asset details manually for consolidated tracking
            </p>

            <form onSubmit={handleAddHolding} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                  Asset Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. HDFC Top 100 Fund, Nifty BeES"
                  value={holdingName}
                  onChange={(e) => setHoldingName(e.target.value)}
                  className="glass-input"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                  Asset Class
                </label>
                <select
                  value={holdingType}
                  onChange={(e) => setHoldingType(e.target.value as any)}
                  className="glass-input"
                >
                  <option value="EQUITY_MF">Equity Mutual Fund</option>
                  <option value="INDEX_ETF">Index ETF / BeES</option>
                  <option value="GOLD_SGB">Sovereign Gold Bond (SGB)</option>
                  <option value="DIRECT_STOCK">Direct Equity / Shares</option>
                  <option value="FIXED_DEPOSIT">Corporate / Bank FD</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Units / Quantity *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="10"
                    value={holdingQty}
                    onChange={(e) => setHoldingQty(e.target.value)}
                    className="glass-input"
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Avg Buy Price (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="250.00"
                    value={holdingBuyPrice}
                    onChange={(e) => setHoldingBuyPrice(e.target.value)}
                    className="glass-input"
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                  Current Estimated Valuation (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Defaults to cost if left blank"
                  value={holdingValuation}
                  onChange={(e) => setHoldingValuation(e.target.value)}
                  className="glass-input"
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-glass">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Holding
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
