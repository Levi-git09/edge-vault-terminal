import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { loadData, saveData } from '../utils/storage';
import { today } from '../utils/tradeCalc';
import { Flame, Plus, Trash2, CheckCircle2, X, ChevronUp, ChevronDown } from 'lucide-react';

// ── Default habits ────────────────────────────────────────────────────────────
const DEFAULT_HABITS = [
    { id: 'workout', label: 'Workout', icon: '🏋️', type: 'check', desc: 'Physical training' },
    { id: 'meditation', label: 'Meditation', icon: '🧘', type: 'check', desc: 'Mindfulness session' },
    { id: 'no_impulse', label: 'No Impulse Trade', icon: '🚫', type: 'check', desc: 'Stayed disciplined' },
    { id: 'no_overtrading', label: 'No Overtrading', icon: '⚖️', type: 'check', desc: 'Followed trade limit' },
    { id: 'water', label: 'Water Intake', icon: '💧', type: 'count', desc: 'Glasses of water', target: 8 },
];

const EMOJI_OPTIONS = ['🏋️', '🧘', '🚫', '⚖️', '💧', '📚', '🏃', '🥗', '😴', '🎯', '💪', '🧠', '✍️', '🔔', '⚡', '🌿', '🎵', '🧹', '🍎', '☀️'];

function getDaysInMonth(year, month) { return new Date(year, month + 1, 0).getDate(); }
function getMonthDates(year, month) {
    return Array.from({ length: getDaysInMonth(year, month) }, (_, i) =>
        new Date(year, month, i + 1).toISOString().slice(0, 10));
}

// ── Add Habit Modal ───────────────────────────────────────────────────────────
function AddHabitModal({ onAdd, onClose }) {
    const [label, setLabel] = useState('');
    const [icon, setIcon] = useState('🎯');
    const [type, setType] = useState('check');
    const [desc, setDesc] = useState('');
    const [target, setTarget] = useState(1);
    const inputRef = useRef(null);

    useEffect(() => { inputRef.current?.focus(); }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!label.trim()) return;
        onAdd({
            id: `custom_${Date.now()}`,
            label: label.trim(),
            icon, type, desc, target: parseInt(target) || 1,
        });
    };

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 200,
            background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
        }} onClick={onClose}>
            <div className="card" style={{ width: 380, padding: '1.75rem', position: 'relative' }} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                    <span style={{ fontWeight: 800, fontSize: '1rem' }}>Add New Habit</span>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', display: 'flex' }}>
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                    {/* Habit Name */}
                    <div className="form-group">
                        <label className="form-label">Habit Name *</label>
                        <input ref={inputRef} className="form-input" value={label} onChange={e => setLabel(e.target.value)}
                            placeholder="e.g. Morning Run" required />
                    </div>

                    {/* Description */}
                    <div className="form-group">
                        <label className="form-label">Description (optional)</label>
                        <input className="form-input" value={desc} onChange={e => setDesc(e.target.value)}
                            placeholder="Short description" />
                    </div>

                    {/* Type */}
                    <div className="form-group">
                        <label className="form-label">Type</label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
                            {[['check', '✅ Check / Done', 'Mark complete or not'],
                            ['count', '🔢 Counter', 'Track a numeric count']].map(([val, lbl, sub]) => (
                                <div key={val} onClick={() => setType(val)} style={{
                                    padding: '0.65rem 0.75rem', borderRadius: 8, cursor: 'pointer', transition: 'all 0.15s',
                                    border: `1px solid ${type === val ? 'var(--accent)' : 'var(--border)'}`,
                                    background: type === val ? 'var(--accent-dim)' : 'transparent',
                                }}>
                                    <div style={{ fontWeight: 700, fontSize: '0.8rem', color: type === val ? 'var(--hover)' : 'var(--text)' }}>{lbl}</div>
                                    <div style={{ fontSize: '0.68rem', color: 'var(--text-3)', marginTop: 2 }}>{sub}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Target (only for count) */}
                    {type === 'count' && (
                        <div className="form-group">
                            <label className="form-label">Daily Target</label>
                            <input className="form-input" type="number" min={1} max={999} value={target}
                                onChange={e => setTarget(e.target.value)} style={{ width: 100 }} />
                        </div>
                    )}

                    {/* Icon picker */}
                    <div className="form-group">
                        <label className="form-label">Icon</label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                            {EMOJI_OPTIONS.map(em => (
                                <button key={em} type="button" onClick={() => setIcon(em)} style={{
                                    width: 34, height: 34, borderRadius: 6, fontSize: '1rem', cursor: 'pointer',
                                    border: `1px solid ${icon === em ? 'var(--accent)' : 'var(--border)'}`,
                                    background: icon === em ? 'var(--accent-dim)' : 'transparent',
                                }}>{em}</button>
                            ))}
                        </div>
                    </div>

                    <button type="submit" className="btn-primary" style={{ marginTop: '0.25rem' }}>
                        <Plus size={15} style={{ marginRight: '0.4rem' }} /> Add Habit
                    </button>
                </form>
            </div>
        </div>
    );
}

// ── Streak / consistency helpers ──────────────────────────────────────────────
function calcStreak(habitsData, habits) {
    let streak = 0;
    const cur = new Date();
    while (true) {
        const dateStr = cur.toISOString().slice(0, 10);
        const dayData = habitsData[dateStr] || {};
        const allDone = habits.every(h => h.type === 'count' ? (dayData[h.id] || 0) >= (h.target || 1) : !!dayData[h.id]);
        if (!allDone) break;
        streak++;
        cur.setDate(cur.getDate() - 1);
    }
    return streak;
}
function calcMonthConsistency(habitsData, habits, year, month) {
    const dates = getMonthDates(year, month).filter(d => d <= today());
    if (!dates.length) return 0;
    const doneDays = dates.filter(d => {
        const day = habitsData[d] || {};
        return habits.every(h => h.type === 'count' ? (day[h.id] || 0) >= (h.target || 1) : !!day[h.id]);
    }).length;
    return Math.round((doneDays / dates.length) * 100);
}
function habitDoneToday(habitType, value, target) {
    return habitType === 'count' ? (value || 0) >= (target || 1) : !!value;
}

// ── MAIN ─────────────────────────────────────────────────────────────────────
export default function HabitTracker() {
    const { currentUser } = useAuth();

    const [habits, setHabits] = useState(() =>
        loadData(currentUser.email, 'habitList', DEFAULT_HABITS));
    const [habitsData, setHabitsData] = useState(() =>
        loadData(currentUser.email, 'habits', {}));
    const [showAddModal, setShowAddModal] = useState(false);
    const [editMode, setEditMode] = useState(false);

    const todayStr = today();
    const todayData = habitsData[todayStr] || {};

    // Persist
    useEffect(() => { saveData(currentUser.email, 'habits', habitsData); }, [habitsData, currentUser.email]);
    useEffect(() => { saveData(currentUser.email, 'habitList', habits); }, [habits, currentUser.email]);

    // ── Toggle / Count handlers ──
    const toggleHabit = useCallback((habitId) => {
        setHabitsData(prev => ({
            ...prev,
            [todayStr]: { ...prev[todayStr], [habitId]: !prev[todayStr]?.[habitId] },
        }));
    }, [todayStr]);

    const adjustCount = useCallback((habitId, delta) => {
        setHabitsData(prev => {
            const cur = prev[todayStr]?.[habitId] || 0;
            const next = Math.max(0, cur + delta);
            return { ...prev, [todayStr]: { ...prev[todayStr], [habitId]: next } };
        });
    }, [todayStr]);

    // ── Habit management ──
    const addHabit = (h) => { setHabits(prev => [...prev, h]); setShowAddModal(false); };
    const removeHabit = (id) => setHabits(prev => prev.filter(h => h.id !== id));

    // ── Stats ──
    const now = new Date();
    const streak = calcStreak(habitsData, habits);
    const consistency = calcMonthConsistency(habitsData, habits, now.getFullYear(), now.getMonth());
    const doneTodayCount = habits.filter(h => habitDoneToday(h.type, todayData[h.id], h.target)).length;
    const allDoneToday = doneTodayCount === habits.length && habits.length > 0;

    const weekDays = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() - (6 - i));
        return d.toISOString().slice(0, 10);
    });

    return (
        <div className="page-enter">
            {showAddModal && <AddHabitModal onAdd={addHabit} onClose={() => setShowAddModal(false)} />}

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Habit Tracker</h2>
                    <p style={{ color: 'var(--text-2)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                        {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                    <div className="streak-pill"><Flame size={13} />{streak} day streak</div>
                    <div style={{ padding: '0.3rem 0.75rem', background: 'var(--accent-dim)', border: '1px solid rgba(177,18,38,0.25)', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        📊 {consistency}% this month
                    </div>
                    <button onClick={() => setEditMode(e => !e)} style={{
                        padding: '0.3rem 0.75rem', borderRadius: 20, fontSize: '0.78rem', fontWeight: 700,
                        border: `1px solid ${editMode ? 'var(--loss)' : 'var(--border)'}`,
                        background: editMode ? 'rgba(239,68,68,0.1)' : 'transparent',
                        color: editMode ? 'var(--loss)' : 'var(--text-2)', cursor: 'pointer',
                    }}>
                        {editMode ? '✓ Done' : '✏ Manage'}
                    </button>
                    <button onClick={() => setShowAddModal(true)} style={{
                        display: 'flex', alignItems: 'center', gap: '0.35rem',
                        padding: '0.3rem 0.75rem', borderRadius: 20, fontSize: '0.78rem', fontWeight: 700,
                        background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer',
                    }}>
                        <Plus size={13} /> Add Habit
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.25rem', alignItems: 'start' }}>
                {/* ── Today's Checklist ── */}
                <div className="card card-no-hover">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                        <span style={{ fontWeight: 800, fontSize: '1rem' }}>Today's Checklist</span>
                        <span style={{ fontSize: '0.8rem', color: allDoneToday ? 'var(--win)' : 'var(--text-2)', fontWeight: 700 }}>
                            {doneTodayCount}/{habits.length} complete
                        </span>
                    </div>

                    {/* Progress bar */}
                    {habits.length > 0 && (
                        <div className="progress-track" style={{ marginBottom: '1.25rem' }}>
                            <div className="progress-fill" style={{
                                width: `${(doneTodayCount / habits.length) * 100}%`,
                                background: allDoneToday
                                    ? 'linear-gradient(90deg, var(--win), #34d399)'
                                    : 'linear-gradient(90deg, var(--accent), var(--hover))',
                            }} />
                        </div>
                    )}

                    {/* Habits list */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {habits.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-3)', fontSize: '0.85rem' }}>
                                No habits yet. Click <strong>+ Add Habit</strong> to get started.
                            </div>
                        )}
                        {habits.map(habit => {
                            const val = todayData[habit.id];
                            const done = habitDoneToday(habit.type, val, habit.target);

                            return (
                                <div key={habit.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 0.85rem', borderRadius: 'var(--radius)', background: done ? 'rgba(16,185,129,0.07)' : 'rgba(255,255,255,0.025)', border: `1px solid ${done ? 'rgba(16,185,129,0.2)' : 'var(--border)'}`, transition: 'all 0.15s', cursor: habit.type === 'check' ? 'pointer' : 'default' }}
                                    onClick={habit.type === 'check' && !editMode ? () => toggleHabit(habit.id) : undefined}>

                                    {/* Check indicator (check type only) */}
                                    {habit.type === 'check' && (
                                        <div style={{ width: 22, height: 22, borderRadius: 6, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: done ? 'var(--win)' : 'rgba(255,255,255,0.07)', border: `1.5px solid ${done ? 'var(--win)' : 'var(--border)'}`, transition: 'all 0.15s' }}>
                                            {done && <CheckCircle2 size={13} color="#fff" strokeWidth={3} />}
                                        </div>
                                    )}

                                    <span style={{ fontSize: '1.2rem', flexShrink: 0 }}>{habit.icon}</span>

                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: done ? 'var(--win)' : 'var(--text)', textDecoration: done && habit.type === 'check' ? 'line-through' : 'none', opacity: done && habit.type === 'check' ? 0.75 : 1 }}>
                                            {habit.label}
                                        </div>
                                        {habit.desc && <div style={{ fontSize: '0.71rem', color: 'var(--text-3)' }}>{habit.desc}</div>}
                                    </div>

                                    {/* Counter controls */}
                                    {habit.type === 'count' && !editMode && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                                            <button onClick={() => adjustCount(habit.id, -1)} style={{ width: 26, height: 26, borderRadius: 6, border: '1px solid var(--border)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <ChevronDown size={13} />
                                            </button>
                                            <span className="mono" style={{ fontSize: '0.9rem', fontWeight: 800, minWidth: 28, textAlign: 'center', color: done ? 'var(--win)' : 'var(--text)' }}>
                                                {val || 0}
                                            </span>
                                            <button onClick={() => adjustCount(habit.id, 1)} style={{ width: 26, height: 26, borderRadius: 6, border: '1px solid var(--border)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <ChevronUp size={13} />
                                            </button>
                                            <span style={{ fontSize: '0.68rem', color: 'var(--text-3)', minWidth: 30 }}>/{habit.target || 1}</span>
                                        </div>
                                    )}

                                    {/* Done badge */}
                                    {done && !editMode && (
                                        <span className="badge badge-win" style={{ flexShrink: 0 }}>Done</span>
                                    )}

                                    {/* Delete button (edit mode) */}
                                    {editMode && (
                                        <button onClick={e => { e.stopPropagation(); removeHabit(habit.id); }} style={{
                                            width: 28, height: 28, borderRadius: 6, flexShrink: 0,
                                            border: '1px solid rgba(239,68,68,0.3)',
                                            background: 'rgba(239,68,68,0.1)', color: 'var(--loss)',
                                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        }}>
                                            <Trash2 size={13} />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {allDoneToday && habits.length > 0 && (
                        <div style={{ marginTop: '1rem', textAlign: 'center', padding: '0.85rem', background: 'var(--win-dim)', borderRadius: 'var(--radius)', border: '1px solid rgba(16,185,129,0.2)' }}>
                            <div style={{ fontSize: '1.25rem' }}>🎯</div>
                            <div style={{ fontWeight: 700, color: 'var(--win)', fontSize: '0.9rem', marginTop: '0.3rem' }}>
                                Perfect Day! All habits completed.
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Sidebar ── */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {/* Weekly heatmap */}
                    <div className="card card-no-hover" style={{ padding: '1.25rem' }}>
                        <div className="section-title" style={{ marginBottom: '0.85rem' }}>Last 7 Days</div>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                            {weekDays.map(dateStr => {
                                const day = habitsData[dateStr] || {};
                                const done = habits.filter(h => habitDoneToday(h.type, day[h.id], h.target)).length;
                                const pct = habits.length ? done / habits.length : 0;
                                const isToday = dateStr === todayStr;
                                return (
                                    <div key={dateStr} style={{ flex: 1, textAlign: 'center' }}>
                                        <div style={{ height: 48, borderRadius: 3, background: pct === 0 ? 'rgba(255,255,255,0.04)' : pct < 0.5 ? 'rgba(245,158,11,0.25)' : pct < 1 ? 'rgba(16,185,129,0.3)' : 'var(--win)', border: isToday ? '1.5px solid var(--accent)' : '1px solid transparent', transition: 'all var(--transition)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: pct > 0 ? '#fff' : 'var(--text-3)' }}>
                                            {done > 0 ? done : ''}
                                        </div>
                                        <div style={{ fontSize: '0.6rem', color: 'var(--text-3)', marginTop: '0.3rem', textTransform: 'uppercase' }}>
                                            {new Date(dateStr + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'short' }).slice(0, 2)}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', fontSize: '0.7rem', color: 'var(--text-3)' }}>
                            {[['var(--win)', 'All done'], ['rgba(16,185,129,0.3)', 'Most'], ['rgba(245,158,11,0.25)', 'Partial'], ['rgba(255,255,255,0.04)', 'None']].map(([col, lbl]) => (
                                <span key={lbl} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <span style={{ width: 10, height: 10, borderRadius: 2, background: col, display: 'inline-block' }} />{lbl}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Monthly consistency */}
                    <div className="card card-no-hover" style={{ padding: '1.25rem' }}>
                        <div className="section-title" style={{ marginBottom: '0.85rem' }}>Monthly Consistency</div>
                        <div style={{ textAlign: 'center', marginBottom: '0.75rem' }}>
                            <div className="mono" style={{ fontSize: '3rem', fontWeight: 900, color: consistency >= 80 ? 'var(--win)' : consistency >= 50 ? '#f59e0b' : 'var(--loss)' }}>
                                {consistency}%
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: '0.25rem' }}>
                                {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                            </div>
                        </div>
                        <div className="progress-track">
                            <div className="progress-fill" style={{ width: `${consistency}%`, background: consistency >= 80 ? 'linear-gradient(90deg, var(--win), #34d399)' : consistency >= 50 ? 'linear-gradient(90deg, #f59e0b, #fbbf24)' : 'linear-gradient(90deg, var(--loss), #f87171)' }} />
                        </div>
                        <div style={{ display: 'flex', fontSize: '0.72rem', color: 'var(--text-3)', marginTop: '0.5rem', justifyContent: 'space-between' }}>
                            <span>0%</span>
                            <span>{consistency >= 80 ? '🔥 Excellent!' : consistency >= 50 ? '💪 Keep going' : '📈 Need improvement'}</span>
                            <span>100%</span>
                        </div>
                    </div>

                    {/* Per-habit completion rate */}
                    <div className="card card-no-hover" style={{ padding: '1.25rem' }}>
                        <div className="section-title" style={{ marginBottom: '0.85rem' }}>Habit Completion Rate</div>
                        {habits.length === 0 && <div style={{ fontSize: '0.8rem', color: 'var(--text-3)' }}>No habits added yet.</div>}
                        {habits.map(habit => {
                            const allDates = getMonthDates(now.getFullYear(), now.getMonth()).filter(d => d <= today());
                            const doneDays = allDates.filter(d => habitDoneToday(habit.type, habitsData[d]?.[habit.id], habit.target)).length;
                            const rate = allDates.length > 0 ? Math.round((doneDays / allDates.length) * 100) : 0;
                            return (
                                <div key={habit.id} style={{ marginBottom: '0.75rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.3rem' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                            {habit.icon} <span style={{ fontWeight: 600 }}>{habit.label}</span>
                                            <span style={{ fontSize: '0.62rem', color: 'var(--text-3)', border: '1px solid var(--border)', borderRadius: 4, padding: '0.05rem 0.3rem' }}>
                                                {habit.type === 'count' ? `×${habit.target}` : '✓'}
                                            </span>
                                        </span>
                                        <span className="mono" style={{ color: rate >= 80 ? 'var(--win)' : rate >= 50 ? '#f59e0b' : 'var(--loss)', fontWeight: 700 }}>{rate}%</span>
                                    </div>
                                    <div className="progress-track" style={{ height: 4 }}>
                                        <div className="progress-fill" style={{ width: `${rate}%`, background: rate >= 80 ? 'var(--win)' : rate >= 50 ? '#f59e0b' : 'var(--loss)' }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
