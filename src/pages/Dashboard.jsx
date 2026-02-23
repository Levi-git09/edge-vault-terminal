import React, { useState, useMemo } from 'react';
import {
    LineChart, Line, XAxis, YAxis, Tooltip,
    ResponsiveContainer, CartesianGrid
} from 'recharts';
import { calcWinRate, avg, today } from '../utils/tradeCalc';
import { loadData } from '../utils/storage';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, AlertTriangle, Target, Activity, Award, Flame } from 'lucide-react';

// ── helpers ──────────────────────────────────────────────────────────────────
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function todayISO() { return new Date().toISOString().slice(0, 10); }
function isoWeek(dateStr) {
    const d = new Date(dateStr);
    const jan4 = new Date(d.getFullYear(), 0, 4);
    const week = Math.ceil(((d - jan4) / 86400000 + jan4.getDay() + 1) / 7);
    return `${d.getFullYear()}-W${String(week).padStart(2, '0')}`;
}
function currentMonthLabel() {
    const n = new Date();
    return `${MONTHS[n.getMonth()]} ${n.getFullYear()}`;
}

// ── Candle builder ────────────────────────────────────────────────────────────
function buildCandles(trades, mode) {
    if (!trades.length) return [];
    const sorted = [...trades].sort((a, b) => new Date(a.date) - new Date(b.date));
    const buckets = {}, bucketOrder = [];
    sorted.forEach(t => {
        const key = mode === 'daily' ? t.date?.slice(0, 10)
            : mode === 'weekly' ? isoWeek(t.date)
                : t.date?.slice(0, 7);
        if (!key) return;
        if (!buckets[key]) { buckets[key] = []; bucketOrder.push(key); }
        buckets[key].push(parseFloat(t.pnl) || 0);
    });
    let cum = 0;
    return bucketOrder.map(key => {
        const pnls = buckets[key];
        const open = cum;
        let running = cum, high = cum, low = cum;
        pnls.forEach(p => { running += p; high = Math.max(high, running); low = Math.min(low, running); });
        cum = running;
        const close = cum;
        const pnl = pnls.reduce((s, v) => s + v, 0);
        let label = key;
        if (mode === 'monthly') { const [y, m] = key.split('-'); label = `${MONTHS_SHORT[parseInt(m) - 1]}'${y.slice(2)}`; }
        else if (mode === 'weekly') { label = key.replace('-W', 'W'); }
        else { label = key.slice(5); }
        return { key, label, open, close, high, low, pnl };
    });
}

// ── Mini SVG Candlestick ──────────────────────────────────────────────────────
function MiniCandleChart({ candles, height = 170 }) {
    const [hovered, setHovered] = useState(null);
    if (!candles.length) return (
        <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', fontSize: '0.78rem' }}>No trades yet</div>
    );
    const VW = 520, PAD = { top: 12, bottom: 22, left: 42, right: 6 };
    const chartW = VW - PAD.left - PAD.right, chartH = height - PAD.top - PAD.bottom;
    const allVals = candles.flatMap(c => [c.high, c.low]);
    const rawMin = Math.min(...allVals), rawMax = Math.max(...allVals);
    const range = rawMax - rawMin || 1, pad = range * 0.12;
    const domMin = rawMin - pad, domMax = rawMax + pad, domRange = domMax - domMin;
    const toY = v => PAD.top + chartH * (1 - (v - domMin) / domRange);
    const zero = toY(0);
    const n = candles.length, xStep = chartW / Math.max(n, 1);
    const cW = Math.max(3, Math.min(18, xStep * 0.6));
    const cx = i => PAD.left + xStep * i + xStep / 2;
    const yTicks = Array.from({ length: 4 }, (_, i) => { const v = domMin + (domRange / 3) * i; return { v, y: toY(v) }; });
    const hov = hovered !== null ? candles[hovered] : null;
    return (
        <div style={{ position: 'relative', width: '100%' }}>
            {hov && (
                <div style={{ position: 'absolute', top: 0, right: 0, zIndex: 10, background: 'rgba(10,10,18,0.92)', border: '1px solid var(--border)', borderRadius: 6, padding: '0.35rem 0.6rem', fontSize: '0.7rem', pointerEvents: 'none', lineHeight: 1.7 }}>
                    <div style={{ fontWeight: 700, color: 'var(--text)', marginBottom: 1 }}>{hov.label}</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: '0 0.6rem' }}>
                        {[['O', hov.open, 'var(--text-2)'], ['H', hov.high, 'var(--win)'], ['L', hov.low, 'var(--loss)'], ['C', hov.close, hov.close >= hov.open ? 'var(--win)' : 'var(--loss)'], ['P&L', hov.pnl, hov.pnl >= 0 ? 'var(--win)' : 'var(--loss)']].map(([l, v, col]) => (
                            <React.Fragment key={l}>
                                <span style={{ color: 'var(--text-3)' }}>{l}</span>
                                <span className="mono" style={{ color: col }}>{l === 'P&L' && v >= 0 ? '+' : ''}₹{Math.abs(v).toFixed(0)}</span>
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            )}
            <svg viewBox={`0 0 ${VW} ${height}`} width="100%" height={height} style={{ overflow: 'visible' }}>
                {yTicks.map(({ v, y }) => (
                    <g key={v}>
                        <line x1={PAD.left} x2={VW - PAD.right} y1={y} y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth={1} />
                        <text x={PAD.left - 3} y={y + 3.5} textAnchor="end" fill="var(--text-3)" fontSize={9}>
                            {Math.abs(v) >= 1000 ? `${v >= 0 ? '' : '-'}${(Math.abs(v) / 1000).toFixed(1)}k` : v.toFixed(0)}
                        </text>
                    </g>
                ))}
                {zero >= PAD.top && zero <= PAD.top + chartH && (
                    <line x1={PAD.left} x2={VW - PAD.right} y1={zero} y2={zero} stroke="rgba(255,255,255,0.18)" strokeWidth={1} strokeDasharray="3 3" />
                )}
                {candles.map((c, i) => {
                    const x = cx(i), isGreen = c.close >= c.open;
                    const fill = isGreen ? '#10b981' : '#ef4444', stroke = isGreen ? 'rgba(16,185,129,0.6)' : 'rgba(239,68,68,0.6)';
                    const bodyTop = toY(Math.max(c.open, c.close)), bodyH = Math.max(1, toY(Math.min(c.open, c.close)) - bodyTop);
                    const isHov = hovered === i, showLabel = n <= 20 || i % Math.ceil(n / 16) === 0;
                    return (
                        <g key={i} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}>
                            <rect x={x - xStep / 2} y={PAD.top} width={xStep} height={chartH} fill={isHov ? 'rgba(255,255,255,0.03)' : 'transparent'} />
                            <line x1={x} x2={x} y1={toY(c.high)} y2={toY(c.low)} stroke={stroke} strokeWidth={1.5} />
                            <rect x={x - cW / 2} y={bodyTop} width={cW} height={bodyH} fill={fill} opacity={isHov ? 1 : 0.82} rx={1.5} />
                            {showLabel && <text x={x} y={height - 4} textAnchor="middle" fill="var(--text-3)" fontSize={8}>{c.label}</text>}
                        </g>
                    );
                })}
            </svg>
        </div>
    );
}

// ── Mini Habit Calendar ───────────────────────────────────────────────────────
function MiniHabitCalendar({ habitsData, habits, onNavigate }) {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayStr = todayISO();

    // build cells
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);

    const getStatus = (day) => {
        if (!day) return null;
        const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        if (key > todayStr) return 'future';
        const dayData = habitsData[key] || {};
        if (!habits.length) return 'none';
        const done = habits.filter(h => h.type === 'count'
            ? (dayData[h.id] || 0) >= (h.target || 1)
            : !!dayData[h.id]).length;
        if (done === 0) return 'none';
        if (done === habits.length) return 'full';
        return 'partial';
    };

    const colorMap = { full: 'var(--win)', partial: 'rgba(245,158,11,0.7)', none: 'rgba(255,255,255,0.05)', future: 'transparent' };

    // streak
    let streak = 0;
    const cur = new Date();
    while (streak < 365) {
        const k = cur.toISOString().slice(0, 10);
        const dd = habitsData[k] || {};
        const allDone = habits.length > 0 && habits.every(h => h.type === 'count' ? (dd[h.id] || 0) >= (h.target || 1) : !!dd[h.id]);
        if (!allDone) break;
        streak++; cur.setDate(cur.getDate() - 1);
    }

    const todayStatus = getStatus(now.getDate());

    return (
        <div onClick={() => onNavigate('habits')} style={{ cursor: 'pointer' }} title="Go to Habit Tracker">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                <span style={{ fontWeight: 800, fontSize: '0.82rem', letterSpacing: '-0.01em' }}>
                    {MONTHS[month]} Habits
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', color: '#f59e0b', fontWeight: 700 }}>
                    <Flame size={11} color="#f59e0b" /> {streak}d
                </div>
            </div>

            {/* Day headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', marginBottom: '0.2rem' }}>
                {DAYS_SHORT.map(d => (
                    <div key={d} style={{ textAlign: 'center', fontSize: '0.55rem', color: 'var(--text-3)', fontWeight: 700, textTransform: 'uppercase' }}>{d}</div>
                ))}
            </div>

            {/* Cells */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '2px' }}>
                {cells.map((day, i) => {
                    if (!day) return <div key={`e-${i}`} />;
                    const status = getStatus(day);
                    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const isToday = key === todayStr;
                    return (
                        <div key={key} style={{
                            height: 18, borderRadius: 3, textAlign: 'center',
                            background: colorMap[status] || 'transparent',
                            border: isToday ? '1px solid rgba(124,58,237,0.6)' : '1px solid transparent',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '0.55rem', fontWeight: isToday ? 800 : 500,
                            color: status === 'full' || status === 'partial' ? '#fff' : 'var(--text-3)',
                        }}>
                            {day}
                        </div>
                    );
                })}
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.55rem', justifyContent: 'center' }}>
                {[['var(--win)', 'All'], ['rgba(245,158,11,0.7)', 'Partial'], ['rgba(255,255,255,0.05)', 'None']].map(([col, lbl]) => (
                    <div key={lbl} style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.58rem', color: 'var(--text-3)' }}>
                        <div style={{ width: 6, height: 6, borderRadius: 1, background: col }} />
                        {lbl}
                    </div>
                ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: '0.45rem', fontSize: '0.6rem', color: 'rgba(124,58,237,0.6)', fontWeight: 600, letterSpacing: '0.05em' }}>
                CLICK TO OPEN HABITS →
            </div>
        </div>
    );
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, subtext, color = 'var(--text)', glow }) {
    return (
        <div className={`card ${glow ? 'card-glass' : ''}`} style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <div style={{ width: 36, height: 36, borderRadius: 'var(--radius)', background: glow || 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={18} color={color} strokeWidth={2} />
                </div>
            </div>
            <div className="stat-value" style={{ color, animation: 'count-up 0.5s ease' }}>{value}</div>
            <div className="stat-label">{label}</div>
            {subtext && <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: '0.5rem' }}>{subtext}</div>}
        </div>
    );
}

function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div className="chart-tooltip">
            <div style={{ color: 'var(--text-2)', fontSize: '0.75rem', marginBottom: '0.25rem' }}>{label}</div>
            <div style={{ color: 'var(--hover)', fontWeight: 700 }}>Score: {payload[0]?.value?.toFixed(0)}</div>
        </div>
    );
}

// ── MAIN DASHBOARD ────────────────────────────────────────────────────────────
export default function Dashboard({ trades, onNavigate }) {
    const { currentUser } = useAuth();
    const winRate = calcWinRate(trades);
    const avgRR = avg(trades, 'rr');
    const avgDisc = avg(trades, 'disciplineScore');
    const totalPnL = trades.reduce((s, t) => s + (parseFloat(t.pnl) || 0), 0);
    const revengeCnt = trades.filter(t => t.revengeTrade).length;
    const impulseCnt = trades.filter(t => t.impulseTrade).length;
    const wins = trades.filter(t => t.pnl > 0).length;
    const losses = trades.filter(t => t.pnl < 0).length;

    const [candleMode, setCandleMode] = useState('daily');

    // Load habits for mini calendar
    const habitsData = useMemo(() => loadData(currentUser.email, 'habits', {}), [currentUser.email]);
    const habits = useMemo(() => loadData(currentUser.email, 'habitList', []), [currentUser.email]);

    const candles = useMemo(() => buildCandles(trades, candleMode), [trades, candleMode]);

    const trendData = useMemo(() => {
        const sorted = [...trades].sort((a, b) => new Date(a.date) - new Date(b.date));
        const byDate = {};
        sorted.forEach(t => {
            const d = t.date?.slice(0, 10) || 'Unknown';
            if (!byDate[d]) byDate[d] = [];
            byDate[d].push(t.disciplineScore);
        });
        return Object.entries(byDate).slice(-14).map(([date, scores]) => ({
            date: new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
            score: +(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(0),
        }));
    }, [trades]);

    const pnlColor = totalPnL >= 0 ? 'var(--win)' : 'var(--loss)';

    const tabStyle = active => ({
        fontSize: '0.7rem', fontWeight: 700, padding: '0.2rem 0.55rem',
        borderRadius: 4, border: active ? '1px solid rgba(124,58,237,0.5)' : '1px solid transparent',
        background: active ? 'rgba(124,58,237,0.18)' : 'transparent',
        color: active ? 'var(--hover)' : 'var(--text-3)',
        cursor: 'pointer', letterSpacing: '0.04em', textTransform: 'uppercase', transition: 'all 0.15s',
    });

    return (
        <div className="page-enter" style={{ padding: '2rem 0' }}>
            {/* Header */}
            <div style={{ marginBottom: '1.75rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Dashboard</h2>
                <p style={{ color: 'var(--text-2)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                    {trades.length} trades logged
                </p>
            </div>

            {/* ── TOP ROW: P&L Hero + Habit Calendar ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: '1.25rem', marginBottom: '1.25rem', alignItems: 'start' }}>

                {/* P&L Hero with Candle Chart */}
                <div className="card card-glass" style={{
                    padding: '1.75rem 2rem',
                    borderLeft: `3px solid ${pnlColor}`,
                    background: totalPnL >= 0
                        ? 'linear-gradient(135deg,rgba(16,185,129,0.06) 0%,var(--card) 60%)'
                        : 'linear-gradient(135deg,rgba(239,68,68,0.06) 0%,var(--card) 60%)',
                }}>
                    <div style={{ display: 'flex', gap: '2rem', alignItems: 'stretch' }}>
                        {/* Left: P&L */}
                        <div style={{ minWidth: 175, flex: '0 0 auto', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                                <Activity size={13} color="var(--text-2)" />
                                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Net P&L</span>
                            </div>
                            <div className="mono" style={{ fontSize: '2.4rem', fontWeight: 900, letterSpacing: '-0.03em', color: pnlColor, lineHeight: 1.1, animation: 'count-up 0.6s ease' }}>
                                {trades.length === 0 ? '₹0.00' : totalPnL >= 0 ? `+₹${totalPnL.toFixed(2)}` : `-₹${Math.abs(totalPnL).toFixed(2)}`}
                            </div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-3)', marginTop: '0.4rem', fontWeight: 600 }}>
                                {currentMonthLabel()}
                            </div>
                            <div style={{ display: 'flex', gap: '1.25rem', marginTop: '0.85rem' }}>
                                <span style={{ fontSize: '0.78rem', color: 'var(--win)' }}>↑ {wins} wins</span>
                                <span style={{ fontSize: '0.78rem', color: 'var(--loss)' }}>↓ {losses} losses</span>
                            </div>
                            {trades.length > 0 && (
                                <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: '0.35rem' }}>{trades.length} total trades</div>
                            )}
                        </div>

                        <div style={{ width: 1, background: 'var(--border)', flexShrink: 0, alignSelf: 'stretch' }} />

                        {/* Right: Candle */}
                        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.3rem', marginBottom: '0.5rem' }}>
                                {[['daily', 'D'], ['weekly', 'W'], ['monthly', 'M']].map(([mode, lbl]) => (
                                    <button key={mode} style={tabStyle(candleMode === mode)} onClick={() => setCandleMode(mode)}>{lbl}</button>
                                ))}
                            </div>
                            <div style={{ flex: 1 }}>
                                <MiniCandleChart candles={candles} height={165} />
                            </div>
                            <div style={{ fontSize: '0.68rem', color: 'var(--text-3)', textAlign: 'right', marginTop: '0.2rem' }}>
                                {candleMode === 'daily' ? 'Daily' : candleMode === 'weekly' ? 'Weekly' : 'Monthly'} candles · hover for OHLC
                            </div>
                        </div>
                    </div>
                </div>

                {/* Habit Mini Calendar */}
                <div className="card card-glass" style={{
                    padding: '1.1rem 1rem',
                    border: '1px solid rgba(124,58,237,0.15)',
                    transition: 'border-color 0.2s, transform 0.15s, box-shadow 0.15s',
                }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)'; e.currentTarget.style.boxShadow = '0 0 18px rgba(124,58,237,0.12)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.15)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                    <MiniHabitCalendar
                        habitsData={habitsData}
                        habits={habits}
                        onNavigate={onNavigate}
                    />
                </div>
            </div>

            {/* ── Stat Cards ── */}
            <div className="grid-4" style={{ marginBottom: '1.25rem' }}>
                <StatCard icon={TrendingUp} label="Win Rate" value={`${winRate}%`}
                    color={winRate >= 50 ? 'var(--win)' : 'var(--loss)'}
                    glow={winRate >= 50 ? 'var(--win-dim)' : 'var(--loss-dim)'}
                    subtext={`${wins}W / ${losses}L`} />
                <StatCard icon={Target} label="Avg Risk:Reward" value={avgRR > 0 ? `${avgRR}R` : '—'}
                    color="var(--hover)" glow="var(--hover-dim)" subtext="across all trades" />
                <StatCard icon={Award} label="Avg Discipline"
                    value={avgDisc > 0 ? `${avgDisc.toFixed(0)}` : '—'}
                    color={avgDisc >= 80 ? 'var(--win)' : avgDisc >= 50 ? '#f59e0b' : 'var(--loss)'}
                    glow={avgDisc >= 80 ? 'var(--win-dim)' : avgDisc >= 50 ? 'rgba(245,158,11,0.12)' : 'var(--loss-dim)'}
                    subtext="out of 100" />
                <div className="card" style={{ padding: '1.5rem' }}>
                    <div style={{ marginBottom: '0.75rem' }}>
                        <div style={{ width: 36, height: 36, borderRadius: 'var(--radius)', background: 'rgba(239,68,68,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <AlertTriangle size={18} color="var(--loss)" strokeWidth={2} />
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <div>
                            <div className="stat-value" style={{ fontSize: '1.5rem', color: 'var(--loss)' }}>{revengeCnt}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-2)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '0.25rem' }}>Revenge</div>
                        </div>
                        <div style={{ width: 1, background: 'var(--border)' }} />
                        <div>
                            <div className="stat-value" style={{ fontSize: '1.5rem', color: '#f59e0b' }}>{impulseCnt}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-2)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '0.25rem' }}>Impulse</div>
                        </div>
                    </div>
                    <div className="stat-label" style={{ marginTop: '0.5rem' }}>Mistake Trades</div>
                </div>
            </div>

            {/* ── Discipline Trend ── */}
            <div className="card card-no-hover" style={{ padding: '1.5rem' }}>
                <div className="section-header">
                    <span className="section-title">Discipline Trend</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>last {trendData.length} sessions</span>
                </div>
                {trendData.length < 2 ? (
                    <div className="empty-state" style={{ padding: '2rem' }}>
                        <Activity size={32} />
                        <span>Add more trades to see your discipline trend</span>
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={trendData} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                            <XAxis dataKey="date" tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Line type="monotone" dataKey="score" stroke="var(--hover)" strokeWidth={2.5}
                                dot={{ fill: 'var(--hover)', r: 4, strokeWidth: 0 }}
                                activeDot={{ r: 6, fill: 'var(--accent)' }} />
                        </LineChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
}
