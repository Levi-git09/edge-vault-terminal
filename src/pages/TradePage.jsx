import React, { useState, useMemo } from 'react';
import TradeForm from '../components/TradeForm';
import TradeList from '../components/TradeList';
import { BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// ── Trade Calendar ────────────────────────────────────────────────────────────
function TradeCalendar({ trades, selectedDate, onSelectDate, marketFilter }) {
    const today = new Date();
    const [viewYear, setViewYear] = useState(today.getFullYear());
    const [viewMonth, setViewMonth] = useState(today.getMonth());

    // Build day → { pnl, count } map — filtered by market
    const dayMap = useMemo(() => {
        const m = {};
        trades
            .filter(t => marketFilter === 'all' || t.market === marketFilter)
            .forEach(t => {
                const key = t.date?.slice(0, 10);
                if (!key) return;
                if (!m[key]) m[key] = { pnl: 0, count: 0 };
                m[key].pnl += parseFloat(t.pnl) || 0;
                m[key].count += 1;
            });
        return m;
    }, [trades, marketFilter]);

    const prevMonth = () => {
        if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
        else setViewMonth(m => m - 1);
    };
    const nextMonth = () => {
        if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
        else setViewMonth(m => m + 1);
    };

    // Build calendar grid
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);

    const todayKey = today.toISOString().slice(0, 10);

    return (
        <div className="card" style={{ padding: '1.1rem', userSelect: 'none' }}>
            {/* Month navigator */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.9rem' }}>
                <button onClick={prevMonth} style={{ background: 'none', border: 'none', color: 'var(--text-2)', cursor: 'pointer', padding: '0.25rem', borderRadius: 4, display: 'flex', alignItems: 'center' }}>
                    <ChevronLeft size={16} />
                </button>
                <span style={{ fontWeight: 800, fontSize: '0.88rem', letterSpacing: '-0.01em' }}>
                    {MONTHS[viewMonth]} {viewYear}
                </span>
                <button onClick={nextMonth} style={{ background: 'none', border: 'none', color: 'var(--text-2)', cursor: 'pointer', padding: '0.25rem', borderRadius: 4, display: 'flex', alignItems: 'center' }}>
                    <ChevronRight size={16} />
                </button>
            </div>

            {/* Day headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: '0.3rem' }}>
                {DAYS.map(d => (
                    <div key={d} style={{ textAlign: 'center', fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.2rem 0' }}>
                        {d}
                    </div>
                ))}
            </div>

            {/* Day cells */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
                {cells.map((day, i) => {
                    if (!day) return <div key={`empty-${i}`} />;
                    const key = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const info = dayMap[key];
                    const isToday = key === todayKey;
                    const isSelected = key === selectedDate;
                    const isWin = info && info.pnl > 0;
                    const isLoss = info && info.pnl < 0;
                    const isBreakeven = info && info.pnl === 0;

                    let bg = 'transparent';
                    let textCol = 'var(--text-2)';
                    if (isSelected) { bg = 'var(--accent)'; textCol = '#fff'; }
                    else if (isWin) { bg = 'rgba(16,185,129,0.18)'; textCol = 'var(--win)'; }
                    else if (isLoss) { bg = 'rgba(239,68,68,0.16)'; textCol = 'var(--loss)'; }
                    else if (isBreakeven) { bg = 'rgba(245,158,11,0.12)'; textCol = '#f59e0b'; }

                    return (
                        <div
                            key={key}
                            onClick={() => onSelectDate(isSelected ? null : key)}
                            style={{
                                position: 'relative',
                                textAlign: 'center',
                                padding: '0.35rem 0.15rem',
                                borderRadius: 6,
                                cursor: info ? 'pointer' : 'default',
                                background: bg,
                                border: isToday && !isSelected ? '1px solid rgba(124,58,237,0.5)' : '1px solid transparent',
                                transition: 'all 0.12s',
                            }}
                            title={info ? `${info.count} trade${info.count !== 1 ? 's' : ''} · P&L: ${info.pnl >= 0 ? '+' : ''}₹${info.pnl.toFixed(0)}` : ''}
                        >
                            <span style={{ fontSize: '0.75rem', fontWeight: isToday ? 800 : 500, color: textCol, lineHeight: 1 }}>
                                {day}
                            </span>
                            {/* P&L amount */}
                            {info && (
                                <div style={{
                                    fontSize: '0.5rem', fontWeight: 700, lineHeight: 1, marginTop: 1,
                                    color: isSelected ? 'rgba(255,255,255,0.85)' : textCol,
                                    whiteSpace: 'nowrap',
                                }}>
                                    {info.pnl >= 0 ? '+' : ''}{Math.abs(info.pnl) >= 1000 ? `${(info.pnl / 1000).toFixed(1)}k` : info.pnl.toFixed(0)}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.85rem', justifyContent: 'center' }}>
                {[['var(--win)', 'Profit'], ['var(--loss)', 'Loss'], ['#f59e0b', 'Breakeven']].map(([col, lbl]) => (
                    <div key={lbl} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.62rem', color: 'var(--text-3)' }}>
                        <div style={{ width: 7, height: 7, borderRadius: '50%', background: col }} />
                        {lbl}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function TradePage({ trades, onAddTrade, onDeleteTrade }) {
    const [selectedDate, setSelectedDate] = useState(null);
    const [marketFilter, setMarketFilter] = useState('all');

    const filteredTrades = useMemo(() => {
        let ts = marketFilter === 'all' ? trades : trades.filter(t => t.market === marketFilter);
        if (selectedDate) ts = ts.filter(t => t.date?.slice(0, 10) === selectedDate);
        return ts;
    }, [trades, selectedDate, marketFilter]);

    const selectedDateInfo = useMemo(() => {
        if (!selectedDate || !filteredTrades.length) return null;
        const pnl = filteredTrades.reduce((s, t) => s + (parseFloat(t.pnl) || 0), 0);
        return { pnl, count: filteredTrades.length };
    }, [selectedDate, filteredTrades]);

    const selectedLabel = selectedDate
        ? new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
        : null;

    return (
        <div className="page-enter" style={{ padding: '2rem 0' }}>
            {/* Header */}
            <div style={{ marginBottom: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <BookOpen size={20} color="var(--accent)" />
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Trade Log</h2>
                    <p style={{ color: 'var(--text-2)', fontSize: '0.85rem', marginTop: '0.15rem' }}>
                        {trades.length} trades recorded
                    </p>
                </div>
            </div>

            {/* Layout: left (calendar + list) | right (form sticky) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '1.25rem', alignItems: 'start' }}>

                {/* ── Left column ── */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>

                    {/* Market filter */}
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                        {[['all', '🌐 All'], ['indian', '🇮🇳 Indian'], ['forex', '🌍 Forex']].map(([val, lbl]) => (
                            <button
                                key={val}
                                onClick={() => { setMarketFilter(val); setSelectedDate(null); }}
                                style={{
                                    flex: 1, padding: '0.4rem 0.5rem', borderRadius: 6,
                                    fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer',
                                    border: 'none', transition: 'all 0.15s',
                                    background: marketFilter === val ? 'var(--accent)' : 'rgba(255,255,255,0.05)',
                                    color: marketFilter === val ? '#fff' : 'var(--text-2)',
                                }}
                            >
                                {lbl}
                            </button>
                        ))}
                    </div>

                    {/* Calendar */}
                    <TradeCalendar
                        trades={trades}
                        selectedDate={selectedDate}
                        onSelectDate={setSelectedDate}
                        marketFilter={marketFilter}
                    />

                    {/* Filter banner when date selected */}
                    {selectedDate && (
                        <div style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            padding: '0.6rem 1rem',
                            background: selectedDateInfo?.pnl >= 0 ? 'rgba(16,185,129,0.07)' : 'rgba(239,68,68,0.07)',
                            border: `1px solid ${selectedDateInfo?.pnl >= 0 ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
                            borderRadius: 8, fontSize: '0.8rem',
                        }}>
                            <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                <span style={{ fontWeight: 700, color: 'var(--text)' }}>{selectedLabel}</span>
                                {selectedDateInfo && (
                                    <>
                                        <span style={{ color: 'var(--text-3)' }}>
                                            {selectedDateInfo.count} trade{selectedDateInfo.count !== 1 ? 's' : ''}
                                        </span>
                                        <span style={{ color: selectedDateInfo.pnl >= 0 ? 'var(--win)' : 'var(--loss)', fontWeight: 700 }} className="mono">
                                            {selectedDateInfo.pnl >= 0 ? '+' : ''}₹{selectedDateInfo.pnl.toFixed(2)}
                                        </span>
                                    </>
                                )}
                                {!selectedDateInfo && (
                                    <span style={{ color: 'var(--text-3)' }}>No trades on this day</span>
                                )}
                            </div>
                            <button onClick={() => setSelectedDate(null)} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                <X size={15} />
                            </button>
                        </div>
                    )}

                    {/* Trade list */}
                    <TradeList trades={filteredTrades} onDelete={onDeleteTrade} />
                </div>

                {/* ── Right column: form (sticky) ── */}
                <div style={{ position: 'sticky', top: 72 }}>
                    <TradeForm onAddTrade={onAddTrade} />
                </div>
            </div>
        </div>
    );
}
