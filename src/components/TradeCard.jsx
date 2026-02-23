import React, { useState } from 'react';
import { fmtDate, discClass } from '../utils/tradeCalc';
import { Trash2, ChevronDown, ChevronUp } from 'lucide-react';

const EMOTION_ICONS = {
    Calm: '😌', Confident: '💪', Anxious: '😰', Fearful: '😨',
    Greedy: '🤑', FOMO: '😱', Bored: '😑', Frustrated: '😤',
    Euphoric: '🤩', Neutral: '😐',
};

const SEGMENT_LABELS = {
    equity: '📈 Equity',
    futures: '🔄 Futures',
    options: '🎯 Option',
    credit_spread: '💠 Spread',
    forex: '🌍 Forex',
};

function StatCell({ label, value, color }) {
    return (
        <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius)', padding: '0.5rem 0.25rem' }}>
            <div className="mono" style={{ fontSize: '0.88rem', fontWeight: 700, color: color || 'var(--text)' }}>{value ?? '—'}</div>
            <div style={{ fontSize: '0.63rem', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '2px' }}>{label}</div>
        </div>
    );
}

export default function TradeCard({ trade, onDelete }) {
    const [expanded, setExpanded] = useState(false);

    const isWin = trade.pnl > 0;
    const isLoss = trade.pnl < 0;
    const pnlColor = isWin ? 'var(--win)' : isLoss ? 'var(--loss)' : 'var(--text-2)';
    const discScore = trade.disciplineScore ?? 100;
    const cardClass = isWin ? 'win' : isLoss ? 'loss' : '';
    const cur = trade.market === 'forex' ? '$' : '₹';
    const segLabel = SEGMENT_LABELS[trade.segment] || (trade.market === 'forex' ? '🌍 Forex' : '🇮🇳 India');

    const pnlStr = trade.pnl != null
        ? `${trade.pnl >= 0 ? '+' : '−'}${cur}${Math.abs(trade.pnl).toFixed(2)}`
        : '—';

    // Build title line for the card header
    const titleExtra = (() => {
        if (trade.segment === 'options')
            return ` ${trade.strike} ${trade.optionType?.split(' ')[0]}`;
        if (trade.segment === 'credit_spread')
            return ` ${trade.spreadType === 'bull_put' ? 'Bull Put' : 'Bear Call'}`;
        return '';
    })();

    return (
        <div
            className={`card trade-card ${cardClass} slide-up`}
            style={{ padding: '1.1rem 1.25rem', cursor: 'pointer' }}
            onClick={() => setExpanded(e => !e)}
        >
            {/* ── Top row ── */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {/* Direction / type icon */}
                <div style={{
                    width: 30, height: 30, borderRadius: 'var(--radius)', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem',
                    background: isWin ? 'var(--win-dim)' : isLoss ? 'var(--loss-dim)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${isWin ? 'rgba(16,185,129,0.25)' : isLoss ? 'rgba(239,68,68,0.25)' : 'var(--border)'}`,
                }}>
                    {trade.segment === 'credit_spread'
                        ? (trade.spreadType === 'bull_put' ? '🐂' : '🐻')
                        : trade.direction === 'long' ? '▲' : '▼'}
                </div>

                {/* Instrument + meta */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 800, fontSize: '0.93rem', letterSpacing: '-0.01em' }}>
                            {trade.instrument}{titleExtra}
                        </span>
                        <span className="badge badge-neutral">{segLabel}</span>
                        {trade.expiry && (
                            <span className="badge badge-neutral" style={{ color: 'var(--text-3)' }}>{trade.expiry}</span>
                        )}
                        {trade.setup && <span className="badge badge-neutral">{trade.setup}</span>}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-3)', marginTop: '0.15rem' }}>
                        {fmtDate(trade.date)}
                        {trade.lotLabel && <span style={{ marginLeft: 8, color: 'var(--text-3)' }}>{trade.lotLabel}</span>}
                    </div>
                </div>

                {/* P&L */}
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div className="mono" style={{ fontSize: '1.1rem', fontWeight: 800, color: pnlColor }}>
                        {pnlStr}
                    </div>
                    {trade.rr != null && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-2)', marginTop: '1px' }}>
                            {trade.rr}R
                        </div>
                    )}
                </div>

                {/* Discipline badge */}
                <div style={{ flexShrink: 0, textAlign: 'center', width: 42 }}>
                    <div className={`mono ${discClass(discScore)}`} style={{ fontWeight: 800, fontSize: '1rem' }}>
                        {discScore}
                    </div>
                    <div style={{ fontSize: '0.62rem', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>disc</div>
                </div>

                {/* Emotion + expand */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', flexShrink: 0 }}>
                    <span title={trade.emotionBefore} style={{ fontSize: '1.1rem' }}>
                        {EMOTION_ICONS[trade.emotionBefore] || '😐'}
                    </span>
                    {expanded ? <ChevronUp size={13} color="var(--text-3)" /> : <ChevronDown size={13} color="var(--text-3)" />}
                </div>
            </div>

            {/* ── Expanded detail ── */}
            <div style={{ maxHeight: expanded ? '700px' : '0', overflow: 'hidden', transition: 'max-height 0.35s ease' }}>
                <div style={{ paddingTop: '1rem', marginTop: '0.75rem', borderTop: '1px solid var(--border)' }}>

                    {/* ── Credit Spread specifics ── */}
                    {trade.segment === 'credit_spread' && (
                        <div style={{ marginBottom: '0.75rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                <div style={{ padding: '0.65rem', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 'var(--radius)', fontSize: '0.82rem' }}>
                                    <div style={{ fontWeight: 700, color: 'var(--loss)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>Short Leg (Sell)</div>
                                    <div>Strike: <strong className="mono">{trade.shortStrike}</strong></div>
                                    <div>Premium: <strong className="mono">₹{trade.shortPremium}</strong></div>
                                </div>
                                <div style={{ padding: '0.65rem', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: 'var(--radius)', fontSize: '0.82rem' }}>
                                    <div style={{ fontWeight: 700, color: 'var(--win)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>Long Leg (Buy)</div>
                                    <div>Strike: <strong className="mono">{trade.longStrike}</strong></div>
                                    <div>Premium: <strong className="mono">₹{trade.longPremium}</strong></div>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '0.5rem' }}>
                                <StatCell label="Net Credit" value={`₹${trade.netCredit?.toFixed(2)}`} color="var(--hover)" />
                                <StatCell label="Max Profit" value={`₹${trade.maxProfit?.toFixed(2)}`} color="var(--win)" />
                                <StatCell label="Max Loss" value={`₹${trade.maxLoss?.toFixed(2)}`} color="var(--loss)" />
                                <StatCell label="Close" value={trade.closeType === 'expired' ? 'Expired' : 'Squared'} />
                            </div>
                        </div>
                    )}

                    {/* ── Options specifics ── */}
                    {trade.segment === 'options' && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '0.5rem', marginBottom: '0.75rem' }}>
                            <StatCell label="Strike" value={trade.strike} />
                            <StatCell label="Type" value={trade.optionType?.split(' ')[0]} color="var(--hover)" />
                            <StatCell label="Entry ₹" value={trade.entry} />
                            <StatCell label="Exit ₹" value={trade.exit} />
                        </div>
                    )}

                    {/* ── Equity / Futures prices ── */}
                    {(trade.segment === 'equity' || trade.segment === 'futures' || (!trade.segment && trade.market !== 'forex')) && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '0.5rem', marginBottom: '0.75rem' }}>
                            <StatCell label="Entry" value={trade.entry} />
                            <StatCell label="Exit" value={trade.exit} />
                            <StatCell label={trade.segment === 'futures' ? 'Lots' : 'Qty'}
                                value={trade.segment === 'futures' ? trade.size : trade.size} />
                            <StatCell label="Risk %" value={trade.riskPct ? `${trade.riskPct}%` : '—'} />
                        </div>
                    )}

                    {/* ── Forex prices ── */}
                    {trade.market === 'forex' && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '0.5rem', marginBottom: '0.75rem' }}>
                            <StatCell label="Entry" value={trade.entry} />
                            <StatCell label="Exit" value={trade.exit} />
                            <StatCell label="Lots" value={trade.size} />
                            <StatCell label="Contract" value={trade.contractSize?.toLocaleString()} />
                        </div>
                    )}

                    {/* Discipline flags */}
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                        <span className={`badge ${trade.followedPlan ? 'badge-win' : 'badge-loss'}`}>
                            {trade.followedPlan ? '✓ Followed Plan' : '✗ No Plan'}
                        </span>
                        {trade.revengeTrade && <span className="badge badge-loss">⚡ Revenge</span>}
                        {trade.impulseTrade && <span className="badge badge-accent">🎯 Impulse</span>}
                    </div>

                    {/* Emotions */}
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem' }}>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-2)' }}>
                            Before: <strong>{EMOTION_ICONS[trade.emotionBefore]} {trade.emotionBefore}</strong>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-2)' }}>
                            After: <strong>{EMOTION_ICONS[trade.emotionAfter]} {trade.emotionAfter}</strong>
                        </div>
                    </div>

                    {/* Notes */}
                    {trade.notes && (
                        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius)', padding: '0.65rem 0.85rem', fontSize: '0.83rem', color: 'var(--text-2)', lineHeight: 1.6, marginBottom: '0.75rem', borderLeft: '2px solid var(--border-strong)' }}>
                            {trade.notes}
                        </div>
                    )}

                    {/* Screenshot */}
                    {trade.screenshot && (
                        <div style={{ marginBottom: '0.75rem' }}>
                            <img src={trade.screenshot} alt="chart" style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }} />
                        </div>
                    )}

                    {/* Delete */}
                    <button
                        className="btn btn-danger btn-sm"
                        onClick={e => { e.stopPropagation(); onDelete(trade.id); }}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                    >
                        <Trash2 size={12} />
                        Delete Trade
                    </button>
                </div>
            </div>
        </div>
    );
}
