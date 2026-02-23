import React, { useState, useRef, useMemo } from 'react';
import { calcDisciplineScore } from '../utils/tradeCalc';
import { Upload, X, Search, Info } from 'lucide-react';
import {
    FOREX_INSTRUMENTS, FOREX_CONTRACT_SIZE, FOREX_CATEGORIES,
    NSE_FNO_STOCKS, FNO_LOT_SIZE, FNO_SECTORS,
    NSE_EQUITY_STOCKS,
    SETUPS_INDIAN, SETUPS_FOREX, OPTION_SETUPS,
} from '../data/instruments';

// ──────────── EMOTIONAL STATES ────────────────────────────────────────────────
const EMOTIONAL_STATES = [
    'Calm', 'Confident', 'Anxious', 'Fearful', 'Greedy',
    'FOMO', 'Bored', 'Frustrated', 'Euphoric', 'Neutral',
];

// ──────────── OPTION TYPES ────────────────────────────────────────────────────
const OPTION_TYPES = ['CE (Call)', 'PE (Put)'];

// ──────────── EXPIRY MONTHS ──────────────────────────────────────────────────
function getExpiryOptions() {
    const opts = [];
    const now = new Date();
    for (let i = 0; i < 6; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
        opts.push(d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }));
    }
    return opts;
}

// ──────────── HELPERS ─────────────────────────────────────────────────────────
function ToggleYN({ value, onChange }) {
    return (
        <div className="toggle-group">
            <button type="button" className={value === true ? 'active' : ''} onClick={() => onChange(true)}>Yes</button>
            <button type="button" className={value === false ? 'active' : ''} onClick={() => onChange(false)}>No</button>
        </div>
    );
}

function FormRow({ children, cols = 2 }) {
    return (
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '0.75rem' }}>
            {children}
        </div>
    );
}

function SectionLabel({ children }) {
    return (
        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
            {children}
        </div>
    );
}

// ──────────── SEARCHABLE INSTRUMENT INPUT ─────────────────────────────────────
function InstrumentSearch({ value, onChange, options, placeholder = 'Search...', renderOption }) {
    const [q, setQ] = useState('');
    const [open, setOpen] = useState(false);
    const ref = useRef();

    const filtered = useMemo(() => {
        if (!q) return options.slice(0, 40);
        return options.filter(o => {
            const sym = typeof o === 'string' ? o : o.symbol;
            const name = typeof o === 'string' ? o : (o.name || '');
            return sym.toLowerCase().includes(q.toLowerCase()) || name.toLowerCase().includes(q.toLowerCase());
        }).slice(0, 40);
    }, [q, options]);

    const selectedLabel = value
        ? (typeof options[0] === 'string' ? value : (() => {
            const found = options.find(o => o.symbol === value);
            return found ? `${found.symbol} — ${found.name}` : value;
        })())
        : '';

    const handleSelect = (opt) => {
        const sym = typeof opt === 'string' ? opt : opt.symbol;
        onChange(sym);
        setQ('');
        setOpen(false);
    };

    return (
        <div style={{ position: 'relative' }} ref={ref}>
            {value ? (
                <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                    <div className="form-input" style={{ flex: 1, fontSize: '0.82rem', color: 'var(--text)', background: 'rgba(255,255,255,0.04)', cursor: 'default', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {selectedLabel}
                    </div>
                    <button type="button" onClick={() => { onChange(''); setQ(''); }}
                        style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', padding: '0.35rem' }}>
                        <X size={14} />
                    </button>
                </div>
            ) : (
                <div style={{ position: 'relative' }}>
                    <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
                    <input
                        className="form-input"
                        placeholder={placeholder}
                        value={q}
                        onChange={e => { setQ(e.target.value); setOpen(true); }}
                        onFocus={() => setOpen(true)}
                        onBlur={() => setTimeout(() => setOpen(false), 180)}
                        style={{ paddingLeft: '2rem', fontSize: '0.85rem' }}
                    />
                </div>
            )}

            {open && !value && filtered.length > 0 && (
                <div style={{
                    position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 200,
                    background: '#1a1a22', border: '1px solid var(--border-strong)',
                    borderRadius: 'var(--radius)', maxHeight: '220px', overflowY: 'auto',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                }}>
                    {filtered.map((opt, i) => {
                        const sym = typeof opt === 'string' ? opt : opt.symbol;
                        return (
                            <div
                                key={sym + i}
                                onMouseDown={() => handleSelect(opt)}
                                style={{
                                    padding: '0.55rem 0.85rem',
                                    cursor: 'pointer',
                                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                                    transition: 'background 0.15s',
                                }}
                                onMouseOver={e => e.currentTarget.style.background = 'rgba(177,18,38,0.1)'}
                                onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                            >
                                {renderOption ? renderOption(opt) : (
                                    <span style={{ fontSize: '0.85rem' }}>{sym}</span>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

// ──────────── LIVE P&L PREVIEW ────────────────────────────────────────────────
function LivePreview({ items }) {
    if (!items.some(i => i.value !== null && i.value !== undefined)) return null;
    return (
        <div style={{
            display: 'grid', gridTemplateColumns: `repeat(${items.length}, 1fr)`, gap: '0.5rem',
            padding: '0.75rem', background: 'rgba(255,255,255,0.03)',
            borderRadius: 'var(--radius)', border: '1px solid var(--border)',
        }}>
            {items.map(item => (
                <div key={item.label} style={{ textAlign: 'center' }}>
                    <div className="mono" style={{ fontSize: '1rem', fontWeight: 700, color: item.color || 'var(--text)' }}>
                        {item.value ?? '—'}
                    </div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: '2px' }}>
                        {item.label}
                    </div>
                </div>
            ))}
        </div>
    );
}

// ──────────── CREDIT SPREAD FORM ──────────────────────────────────────────────
function CreditSpreadFields({ form, set, fnoOptions }) {
    const spreadType = form.spreadType;
    const lotSize = FNO_LOT_SIZE[form.fnoInstrument] || 1;
    const lots = parseInt(form.lots || 1);

    const sEntry = parseFloat(form.shortEntry || 0);
    const sExit = parseFloat(form.shortExit || 0);
    const lEntry = parseFloat(form.longEntry || 0);
    const lExit = parseFloat(form.longExit || 0);

    // Short leg: sold at sEntry, bought back at sExit → gain if sEntry > sExit
    const shortPnl = (sEntry - sExit) * lots * lotSize;
    // Long leg: bought at lEntry, sold at lExit → gain if lExit > lEntry
    const longPnl = (lExit - lEntry) * lots * lotSize;
    const totalPnl = shortPnl + longPnl;

    // max profit / max loss for reference (entry side)
    const netCredit = sEntry - lEntry;
    const strikeDiff = Math.abs(parseFloat(form.shortStrike || 0) - parseFloat(form.longStrike || 0));
    const maxProfit = netCredit * lots * lotSize;
    const maxLoss = (strikeDiff - netCredit) * lots * lotSize;
    const rr = maxLoss > 0 ? +(maxProfit / maxLoss).toFixed(2) : null;

    const hasEntry = form.shortEntry && form.longEntry;
    const hasExit = form.shortExit && form.longExit;
    const disc = calcDisciplineScore(form.followedPlan, form.revengeTrade, form.impulseTrade);

    return (
        <>
            {/* Spread Type */}
            <div className="form-group">
                <label className="form-label">Spread Strategy</label>
                <div className="toggle-group">
                    <button type="button" className={spreadType === 'bull_put' ? 'active' : ''} onClick={() => set('spreadType', 'bull_put')}>
                        🐂 Bull Put Spread
                    </button>
                    <button type="button" className={spreadType === 'bear_call' ? 'active' : ''} onClick={() => set('spreadType', 'bear_call')}>
                        🐻 Bear Call Spread
                    </button>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: '0.3rem', lineHeight: 1.5 }}>
                    {spreadType === 'bull_put'
                        ? 'Sell higher strike PE + Buy lower strike PE. Profit if price stays above short strike.'
                        : 'Sell lower strike CE + Buy higher strike CE. Profit if price stays below short strike.'
                    }
                </div>
            </div>

            {/* Instrument */}
            <div className="form-group">
                <label className="form-label">Instrument (F&O)</label>
                <InstrumentSearch
                    value={form.fnoInstrument}
                    onChange={v => { set('fnoInstrument', v); if (FNO_LOT_SIZE[v]) set('lotSize', FNO_LOT_SIZE[v]); }}
                    options={fnoOptions}
                    placeholder="Search NIFTY, BANKNIFTY, stock..."
                    renderOption={opt => (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem' }}>
                            <span style={{ fontWeight: 700 }}>{opt.symbol}</span>
                            <span style={{ color: 'var(--text-3)', fontSize: '0.74rem' }}>{opt.name} · Lot: {opt.lotSize}</span>
                        </div>
                    )}
                />
                {form.fnoInstrument && (
                    <div style={{ fontSize: '0.72rem', color: 'var(--hover)', marginTop: '0.25rem' }}>
                        Lot size: {FNO_LOT_SIZE[form.fnoInstrument] || '—'} shares
                    </div>
                )}
            </div>

            {/* Expiry + Lots */}
            <FormRow>
                <div className="form-group">
                    <label className="form-label">Expiry</label>
                    <select className="form-select" value={form.expiry} onChange={e => set('expiry', e.target.value)}>
                        <option value="">Select expiry...</option>
                        {getExpiryOptions().map(e => <option key={e} value={e}>{e}</option>)}
                    </select>
                </div>
                <div className="form-group">
                    <label className="form-label">No. of Lots</label>
                    <input className="form-input" type="number" min="1" placeholder="1" value={form.lots} onChange={e => set('lots', e.target.value)} />
                </div>
            </FormRow>

            {/* Short Leg (Sell) */}
            <div style={{ padding: '0.75rem', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 'var(--radius)' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--loss)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.6rem' }}>
                    ⬇ Short Leg — Sell {spreadType === 'bull_put' ? 'Higher Strike PE' : 'Lower Strike CE'}
                </div>
                <FormRow>
                    <div className="form-group">
                        <label className="form-label">Strike ({spreadType === 'bull_put' ? 'PE' : 'CE'})</label>
                        <input className="form-input" type="number" step="any" placeholder="24500" value={form.shortStrike} onChange={e => set('shortStrike', e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Entry Premium (₹)</label>
                        <input className="form-input" type="number" step="any" placeholder="20" value={form.shortEntry} onChange={e => set('shortEntry', e.target.value)} required />
                    </div>
                </FormRow>
                <div className="form-group">
                    <label className="form-label">Exit Premium (₹) <span style={{ color: 'var(--text-3)', fontWeight: 400 }}>— price paid to close this sell</span></label>
                    <input className="form-input" type="number" step="any" placeholder="4" value={form.shortExit} onChange={e => set('shortExit', e.target.value)} />
                </div>
                {form.shortEntry && form.shortExit && (
                    <div style={{ fontSize: '0.78rem', color: sEntry >= sExit ? 'var(--win)' : 'var(--loss)', marginTop: '0.3rem' }}>
                        Short leg P&L: {sEntry >= sExit ? '+' : ''}₹{shortPnl.toFixed(2)}
                        <span style={{ color: 'var(--text-3)', marginLeft: 8 }}>({sEntry} − {sExit} = {(sEntry - sExit).toFixed(2)} × {lots} lots × {lotSize})</span>
                    </div>
                )}
            </div>

            {/* Long Leg (Buy) */}
            <div style={{ padding: '0.75rem', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: 'var(--radius)' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--win)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.6rem' }}>
                    ⬆ Long Leg — Buy {spreadType === 'bull_put' ? 'Lower Strike PE' : 'Higher Strike CE'}
                </div>
                <FormRow>
                    <div className="form-group">
                        <label className="form-label">Strike ({spreadType === 'bull_put' ? 'PE' : 'CE'})</label>
                        <input className="form-input" type="number" step="any" placeholder="24400" value={form.longStrike} onChange={e => set('longStrike', e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Entry Premium (₹)</label>
                        <input className="form-input" type="number" step="any" placeholder="10" value={form.longEntry} onChange={e => set('longEntry', e.target.value)} required />
                    </div>
                </FormRow>
                <div className="form-group">
                    <label className="form-label">Exit Premium (₹) <span style={{ color: 'var(--text-3)', fontWeight: 400 }}>— price received when closing this buy</span></label>
                    <input className="form-input" type="number" step="any" placeholder="2" value={form.longExit} onChange={e => set('longExit', e.target.value)} />
                </div>
                {form.longEntry && form.longExit && (
                    <div style={{ fontSize: '0.78rem', color: lExit >= lEntry ? 'var(--win)' : 'var(--loss)', marginTop: '0.3rem' }}>
                        Long leg P&L: {lExit >= lEntry ? '+' : ''}₹{longPnl.toFixed(2)}
                        <span style={{ color: 'var(--text-3)', marginLeft: 8 }}>({lExit} − {lEntry} = {(lExit - lEntry).toFixed(2)} × {lots} lots × {lotSize})</span>
                    </div>
                )}
            </div>

            {/* Net credit info (entry side) */}
            {hasEntry && (
                <div style={{ padding: '0.6rem 0.85rem', background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: 'var(--radius)', fontSize: '0.82rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <span>Net Credit: <strong className="mono" style={{ color: 'var(--hover)' }}>₹{netCredit.toFixed(2)}/share</strong></span>
                    <span>Max Profit: <strong className="mono" style={{ color: 'var(--win)' }}>₹{maxProfit.toFixed(2)}</strong></span>
                    <span>Max Loss: <strong className="mono" style={{ color: 'var(--loss)' }}>₹{maxLoss.toFixed(2)}</strong></span>
                    {rr > 0 && <span>R:R: <strong className="mono" style={{ color: 'var(--hover)' }}>{rr}</strong></span>}
                </div>
            )}

            {/* Live preview */}
            <LivePreview items={[
                { label: 'Net P&L', value: hasExit ? `${totalPnl >= 0 ? '+' : ''}₹${Math.abs(totalPnl).toFixed(2)}` : null, color: totalPnl >= 0 ? 'var(--win)' : 'var(--loss)' },
                { label: 'Short Leg', value: hasExit ? `${shortPnl >= 0 ? '+' : ''}₹${shortPnl.toFixed(2)}` : null, color: shortPnl >= 0 ? 'var(--win)' : 'var(--loss)' },
                { label: 'Long Leg', value: hasExit ? `${longPnl >= 0 ? '+' : ''}₹${longPnl.toFixed(2)}` : null, color: longPnl >= 0 ? 'var(--win)' : 'var(--loss)' },
                { label: 'Discipline', value: `${disc}/100`, color: disc >= 80 ? 'var(--win)' : disc >= 50 ? '#f59e0b' : 'var(--loss)' },
            ]} />
        </>
    );
}

// ──────────── MAIN FORM ───────────────────────────────────────────────────────
const todayISO = () => new Date().toISOString().slice(0, 10);

const INIT = {
    market: 'indian',
    segment: 'equity',   // equity | futures | options | credit_spread
    tradeDate: todayISO(),
    // common
    fnoInstrument: '',
    equityStock: '',
    direction: 'long',
    lots: '1',
    lotSize: '',
    expiry: '',
    setup: '',
    followedPlan: true,
    revengeTrade: false,
    impulseTrade: false,
    emotionBefore: 'Calm',
    emotionAfter: 'Calm',
    notes: '',
    screenshot: null,
    // equity/futures
    entry: '',
    exit: '',
    qty: '',
    riskPct: '',
    // options (single leg)
    optionType: 'CE (Call)',
    strike: '',
    entryPremium: '',
    exitPremium: '',
    // credit spread
    spreadType: 'bull_put',
    shortStrike: '',
    shortEntry: '',
    shortExit: '',
    longStrike: '',
    longEntry: '',
    longExit: '',
    // forex
    forexInstrument: '',
    contractSize: '',
    forexEntry: '',
    forexExit: '',
    forexLots: '',
};

export default function TradeForm({ onAddTrade }) {
    const [form, setForm] = useState(INIT);
    const [preview, setPreview] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [sectorFilter, setSectorFilter] = useState('All');
    const fileRef = useRef();

    const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

    // ── Filtered F&O list ──
    const fnoOptions = useMemo(() => {
        if (sectorFilter === 'All') return NSE_FNO_STOCKS;
        return NSE_FNO_STOCKS.filter(s => s.sector === sectorFilter);
    }, [sectorFilter]);

    // ── Forex instrument details ──
    const forexInfo = useMemo(() =>
        FOREX_INSTRUMENTS.find(f => f.symbol === form.forexInstrument),
        [form.forexInstrument]
    );

    // ── Live calculations ──
    const getLiveDisplay = () => {
        const disc = calcDisciplineScore(form.followedPlan, form.revengeTrade, form.impulseTrade);
        if (form.market === 'forex') {
            const cs = parseFloat(form.contractSize) || forexInfo?.contractSize || 100000;
            const lots = parseFloat(form.forexLots) || 1;
            const pips = ((parseFloat(form.forexExit) || 0) - (parseFloat(form.forexEntry) || 0)) / (forexInfo?.pip || 0.0001);
            const pnl = pips * (forexInfo?.pip || 0.0001) * cs * lots;
            if (!form.forexEntry || !form.forexExit) return null;
            return [
                { label: 'P&L', value: `${pnl >= 0 ? '+' : ''}$${Math.abs(pnl).toFixed(2)}`, color: pnl >= 0 ? 'var(--win)' : 'var(--loss)' },
                { label: 'Pips', value: pips.toFixed(1), color: pips >= 0 ? 'var(--win)' : 'var(--loss)' },
                { label: 'Discipline', value: `${disc}/100`, color: disc >= 80 ? 'var(--win)' : disc >= 50 ? '#f59e0b' : 'var(--loss)' },
            ];
        }
        if (form.segment === 'equity') {
            const sizeN = parseFloat(form.qty);
            const pnl = ((parseFloat(form.exit) || 0) - (parseFloat(form.entry) || 0)) * sizeN;
            if (!form.entry || !form.exit || !form.qty) return null;
            return [
                { label: 'P&L', value: `${pnl >= 0 ? '+' : ''}₹${Math.abs(pnl).toFixed(2)}`, color: pnl >= 0 ? 'var(--win)' : 'var(--loss)' },
                { label: 'Discipline', value: `${disc}/100`, color: disc >= 80 ? 'var(--win)' : disc >= 50 ? '#f59e0b' : 'var(--loss)' },
            ];
        }
        if (form.segment === 'futures') {
            const ls = FNO_LOT_SIZE[form.fnoInstrument] || 1;
            const lots = parseInt(form.lots) || 1;
            const pnl = ((parseFloat(form.exit) || 0) - (parseFloat(form.entry) || 0)) * ls * lots;
            if (!form.entry || !form.exit) return null;
            return [
                { label: 'P&L', value: `${pnl >= 0 ? '+' : ''}₹${Math.abs(pnl).toFixed(2)}`, color: pnl >= 0 ? 'var(--win)' : 'var(--loss)' },
                { label: 'Lot Size', value: ls, color: 'var(--hover)' },
                { label: 'Discipline', value: `${disc}/100`, color: disc >= 80 ? 'var(--win)' : disc >= 50 ? '#f59e0b' : 'var(--loss)' },
            ];
        }
        if (form.segment === 'options') {
            const ls = FNO_LOT_SIZE[form.fnoInstrument] || 1;
            const lots = parseInt(form.lots) || 1;
            const pnl = ((parseFloat(form.exitPremium) || 0) - (parseFloat(form.entryPremium) || 0)) * ls * lots;
            if (!form.entryPremium || !form.exitPremium) return null;
            return [
                { label: 'P&L', value: `${pnl >= 0 ? '+' : ''}₹${Math.abs(pnl).toFixed(2)}`, color: pnl >= 0 ? 'var(--win)' : 'var(--loss)' },
                { label: 'Lot Size', value: ls, color: 'var(--hover)' },
                { label: 'Discipline', value: `${disc}/100`, color: disc >= 80 ? 'var(--win)' : disc >= 50 ? '#f59e0b' : 'var(--loss)' },
            ];
        }
        return null;
    };

    const liveDisplay = getLiveDisplay();

    // ── Submit ──
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        await new Promise(r => setTimeout(r, 250));

        const disc = calcDisciplineScore(form.followedPlan, form.revengeTrade, form.impulseTrade);
        let trade = {
            id: Date.now().toString(),
            date: form.tradeDate ? new Date(form.tradeDate).toISOString() : new Date().toISOString(),
            market: form.market,
            segment: form.market === 'indian' ? form.segment : 'forex',
            followedPlan: form.followedPlan,
            revengeTrade: form.revengeTrade,
            impulseTrade: form.impulseTrade,
            disciplineScore: disc,
            emotionBefore: form.emotionBefore,
            emotionAfter: form.emotionAfter,
            setup: form.setup,
            notes: form.notes,
            screenshot: form.screenshot,
        };

        if (form.market === 'forex') {
            const cs = parseFloat(form.contractSize) || forexInfo?.contractSize || 100000;
            const lots = parseFloat(form.forexLots) || 1;
            const en = parseFloat(form.forexEntry);
            const ex = parseFloat(form.forexExit);
            const pips = (ex - en) / (forexInfo?.pip || 0.0001);
            const pnl = pips * (forexInfo?.pip || 0.0001) * cs * lots;
            Object.assign(trade, {
                instrument: form.forexInstrument,
                direction: form.direction,
                entry: en, exit: ex,
                size: lots, contractSize: cs,
                pnl, rr: null,
                lotLabel: `${lots} lot(s)`,
                forexCategory: forexInfo?.category,
            });
        } else if (form.segment === 'equity') {
            const qty = parseFloat(form.qty);
            const pnl = (parseFloat(form.exit) - parseFloat(form.entry)) * qty;
            const rr = form.riskPct ? +((Math.abs(parseFloat(form.exit) - parseFloat(form.entry))) / (parseFloat(form.entry) * parseFloat(form.riskPct) / 100)).toFixed(2) : null;
            Object.assign(trade, {
                instrument: form.equityStock,
                direction: form.direction,
                entry: parseFloat(form.entry),
                exit: parseFloat(form.exit),
                size: qty, pnl, rr,
                lotLabel: `${qty} shares`,
            });
        } else if (form.segment === 'futures') {
            const ls = FNO_LOT_SIZE[form.fnoInstrument] || 1;
            const lots = parseInt(form.lots);
            const pnl = (parseFloat(form.exit) - parseFloat(form.entry)) * ls * lots;
            const rr = form.riskPct ? +((Math.abs(parseFloat(form.exit) - parseFloat(form.entry))) / (parseFloat(form.entry) * parseFloat(form.riskPct) / 100)).toFixed(2) : null;
            Object.assign(trade, {
                instrument: form.fnoInstrument,
                direction: form.direction,
                entry: parseFloat(form.entry),
                exit: parseFloat(form.exit),
                size: lots, lotSize: ls, pnl, rr,
                expiry: form.expiry,
                lotLabel: `${lots} lot × ${ls} = ${lots * ls} shares`,
            });
        } else if (form.segment === 'options') {
            const ls = FNO_LOT_SIZE[form.fnoInstrument] || 1;
            const lots = parseInt(form.lots);
            const pnl = (parseFloat(form.exitPremium) - parseFloat(form.entryPremium)) * ls * lots;
            Object.assign(trade, {
                instrument: form.fnoInstrument,
                optionType: form.optionType,
                strike: parseFloat(form.strike),
                direction: form.direction,
                entry: parseFloat(form.entryPremium),
                exit: parseFloat(form.exitPremium),
                size: lots, lotSize: ls, pnl, rr: null,
                expiry: form.expiry,
                lotLabel: `${lots} lot × ${ls} = ${lots * ls} shares`,
            });
        } else if (form.segment === 'credit_spread') {
            const ls = FNO_LOT_SIZE[form.fnoInstrument] || 1;
            const lots = parseInt(form.lots);
            const sEntry = parseFloat(form.shortEntry || 0);
            const sExit = parseFloat(form.shortExit || 0);
            const lEntry = parseFloat(form.longEntry || 0);
            const lExit = parseFloat(form.longExit || 0);
            const shortPnl = (sEntry - sExit) * ls * lots;
            const longPnl = (lExit - lEntry) * ls * lots;
            const pnl = shortPnl + longPnl;
            const netCredit = sEntry - lEntry;
            const strikeDiff = Math.abs(parseFloat(form.shortStrike || 0) - parseFloat(form.longStrike || 0));
            const maxProfit = netCredit * ls * lots;
            const maxLoss = (strikeDiff - netCredit) * ls * lots;
            const rr = maxLoss > 0 ? +(maxProfit / maxLoss).toFixed(2) : null;
            Object.assign(trade, {
                instrument: form.fnoInstrument,
                spreadType: form.spreadType,
                shortStrike: parseFloat(form.shortStrike),
                longStrike: parseFloat(form.longStrike),
                shortEntry: sEntry, shortExit: sExit,
                longEntry: lEntry, longExit: lExit,
                shortPnl, longPnl,
                netCredit, maxProfit, maxLoss,
                size: lots, lotSize: ls, pnl, rr,
                expiry: form.expiry,
                direction: form.spreadType === 'bull_put' ? 'long' : 'short',
                lotLabel: `${lots} lot × ${ls} = ${lots * ls} shares`,
            });
        }

        onAddTrade(trade);
        setSubmitting(false);
        setSuccess(true);
        setForm(INIT);
        setPreview(null);
        setSectorFilter('All');
        setTimeout(() => setSuccess(false), 2200);
    };

    // ── File ──
    const handleFile = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => { set('screenshot', ev.target.result); setPreview(ev.target.result); };
        reader.readAsDataURL(file);
    };

    const preview64 = preview || form.screenshot;
    const SEGMENTS_INDIAN = [
        { id: 'equity', label: '📈 Equity' },
        { id: 'futures', label: '🔄 Futures' },
        { id: 'options', label: '🎯 Options' },
        { id: 'credit_spread', label: '💠 Credit Spread' },
    ];

    // setups
    const setupList = form.market === 'forex' ? SETUPS_FOREX
        : form.segment === 'options' || form.segment === 'credit_spread' ? OPTION_SETUPS
            : SETUPS_INDIAN;

    return (
        <div className="card card-no-hover" style={{ padding: '1.5rem' }}>
            <div className="section-header" style={{ marginBottom: '1.25rem' }}>
                <span style={{ fontWeight: 800, fontSize: '1rem', letterSpacing: '-0.01em' }}>Log Trade</span>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>

                {/* ── Market ── */}
                <div className="form-group">
                    <label className="form-label">Market</label>
                    <div className="toggle-group">
                        <button type="button" className={form.market === 'indian' ? 'active' : ''} onClick={() => setForm(f => ({ ...INIT, market: 'indian', segment: f.segment }))}>
                            🇮🇳 Indian
                        </button>
                        <button type="button" className={form.market === 'forex' ? 'active' : ''} onClick={() => setForm({ ...INIT, market: 'forex' })}>
                            🌍 Forex / Global
                        </button>
                    </div>
                </div>

                {/* ── Indian Segments ── */}
                {form.market === 'indian' && (
                    <div className="form-group">
                        <label className="form-label">Segment</label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '0.3rem' }}>
                            {SEGMENTS_INDIAN.map(seg => (
                                <button
                                    key={seg.id}
                                    type="button"
                                    onClick={() => set('segment', seg.id)}
                                    style={{
                                        padding: '0.4rem 0.25rem', borderRadius: 'var(--radius)', fontSize: '0.72rem',
                                        fontWeight: 700, cursor: 'pointer', transition: 'all var(--transition)',
                                        textAlign: 'center', border: 'none',
                                        background: form.segment === seg.id ? 'var(--accent)' : 'rgba(255,255,255,0.04)',
                                        color: form.segment === seg.id ? '#fff' : 'var(--text-2)',
                                    }}
                                >
                                    {seg.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── Trade Date ── */}
                <div className="form-group">
                    <label className="form-label">Trade Date</label>
                    <input
                        className="form-input"
                        type="date"
                        value={form.tradeDate}
                        max={todayISO()}
                        onChange={e => set('tradeDate', e.target.value)}
                        style={{ colorScheme: 'dark' }}
                    />
                    {form.tradeDate !== todayISO() && (
                        <div style={{ fontSize: '0.72rem', color: '#f59e0b', marginTop: '0.3rem' }}>
                            ⚠ Logging for {new Date(form.tradeDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                    )}
                </div>

                {/* ══════════════════════════════════════════════════════════════════ */}
                {/* ── FOREX ── */}
                {/* ══════════════════════════════════════════════════════════════════ */}
                {form.market === 'forex' && (<>
                    {/* Category filter row */}
                    <div className="form-group">
                        <label className="form-label">Category</label>
                        <select className="form-select" value={form.forexCategory || ''} onChange={e => { set('forexCategory', e.target.value); set('forexInstrument', ''); }}>
                            <option value="">All Categories</option>
                            {FOREX_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Instrument</label>
                        <InstrumentSearch
                            value={form.forexInstrument}
                            onChange={v => {
                                const info = FOREX_INSTRUMENTS.find(f => f.symbol === v);
                                set('forexInstrument', v);
                                if (info) set('contractSize', info.contractSize.toString());
                            }}
                            options={form.forexCategory
                                ? FOREX_INSTRUMENTS.filter(f => f.category === form.forexCategory)
                                : FOREX_INSTRUMENTS}
                            placeholder="Search EUR/USD, XAU, US30..."
                            renderOption={opt => (
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                                    <span><strong>{opt.symbol}</strong> <span style={{ color: 'var(--text-3)' }}>{opt.name}</span></span>
                                    <span className="badge badge-neutral" style={{ marginLeft: 8 }}>{opt.category}</span>
                                </div>
                            )}
                        />
                        {forexInfo && (
                            <div style={{ display: 'flex', gap: '1rem', fontSize: '0.72rem', color: 'var(--text-2)', marginTop: '0.3rem' }}>
                                <span>Contract: <strong className="mono">{forexInfo.contractSize.toLocaleString()} {forexInfo.unit || 'units'}</strong></span>
                                <span>Pip: <strong className="mono">{forexInfo.pip}</strong></span>
                                <span>Type: <strong>{forexInfo.category}</strong></span>
                            </div>
                        )}
                    </div>

                    <FormRow>
                        <div className="form-group">
                            <label className="form-label">Direction</label>
                            <div className="toggle-group">
                                <button type="button" className={form.direction === 'long' ? 'active' : ''} onClick={() => set('direction', 'long')}>▲ Buy</button>
                                <button type="button" className={form.direction === 'short' ? 'active' : ''} onClick={() => set('direction', 'short')}>▼ Sell</button>
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">No. of Lots</label>
                            <input className="form-input" type="number" step="0.01" min="0.01" placeholder="1.00" value={form.forexLots} onChange={e => set('forexLots', e.target.value)} required />
                        </div>
                    </FormRow>

                    <FormRow>
                        <div className="form-group">
                            <label className="form-label">Entry Price</label>
                            <input className="form-input" type="number" step="any" placeholder="1.0850" value={form.forexEntry} onChange={e => set('forexEntry', e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Exit Price</label>
                            <input className="form-input" type="number" step="any" placeholder="1.0900" value={form.forexExit} onChange={e => set('forexExit', e.target.value)} required />
                        </div>
                    </FormRow>

                    {/* Contract size (auto-filled, editable) */}
                    <div className="form-group">
                        <label className="form-label">Contract Size (units per lot)</label>
                        <input className="form-input" type="number" step="1" placeholder="100000" value={form.contractSize} onChange={e => set('contractSize', e.target.value)} />
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-3)', marginTop: '0.2rem' }}>Auto-filled from instrument. Edit if your broker differs.</span>
                    </div>
                </>)}

                {/* ══════════════════════════════════════════════════════════════════ */}
                {/* ── INDIAN: EQUITY ── */}
                {/* ══════════════════════════════════════════════════════════════════ */}
                {form.market === 'indian' && form.segment === 'equity' && (<>
                    <div className="form-group">
                        <label className="form-label">Stock</label>
                        <InstrumentSearch
                            value={form.equityStock}
                            onChange={v => set('equityStock', v)}
                            options={NSE_EQUITY_STOCKS}
                            placeholder="Search NSE stock (e.g. RELIANCE, TCS)..."
                            renderOption={opt => <span style={{ fontSize: '0.85rem' }}>{opt}</span>}
                        />
                    </div>

                    <FormRow>
                        <div className="form-group">
                            <label className="form-label">Direction</label>
                            <div className="toggle-group">
                                <button type="button" className={form.direction === 'long' ? 'active' : ''} onClick={() => set('direction', 'long')}>▲ Buy</button>
                                <button type="button" className={form.direction === 'short' ? 'active' : ''} onClick={() => set('direction', 'short')}>▼ Short</button>
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Quantity (shares)</label>
                            <input className="form-input" type="number" min="1" placeholder="100" value={form.qty} onChange={e => set('qty', e.target.value)} required />
                        </div>
                    </FormRow>

                    <FormRow>
                        <div className="form-group">
                            <label className="form-label">Entry Price (₹)</label>
                            <input className="form-input" type="number" step="any" placeholder="2500.00" value={form.entry} onChange={e => set('entry', e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Exit Price (₹)</label>
                            <input className="form-input" type="number" step="any" placeholder="2600.00" value={form.exit} onChange={e => set('exit', e.target.value)} required />
                        </div>
                    </FormRow>

                    <div className="form-group">
                        <label className="form-label">Risk %</label>
                        <input className="form-input" type="number" step="any" placeholder="1.0" value={form.riskPct} onChange={e => set('riskPct', e.target.value)} />
                    </div>
                </>)}

                {/* ══════════════════════════════════════════════════════════════════ */}
                {/* ── INDIAN: FUTURES ── */}
                {/* ══════════════════════════════════════════════════════════════════ */}
                {form.market === 'indian' && form.segment === 'futures' && (<>
                    {/* Sector filter */}
                    <div className="form-group">
                        <label className="form-label">Filter by Sector</label>
                        <select className="form-select" value={sectorFilter} onChange={e => setSectorFilter(e.target.value)}>
                            <option value="All">All Sectors</option>
                            {FNO_SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">F&O Instrument</label>
                        <InstrumentSearch
                            value={form.fnoInstrument}
                            onChange={v => { set('fnoInstrument', v); if (FNO_LOT_SIZE[v]) set('lotSize', FNO_LOT_SIZE[v]); }}
                            options={fnoOptions}
                            placeholder="Search NIFTY, BANKNIFTY, RELIANCE..."
                            renderOption={opt => (
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem' }}>
                                    <div>
                                        <span style={{ fontWeight: 700 }}>{opt.symbol}</span>
                                        <span style={{ color: 'var(--text-3)', marginLeft: 8, fontSize: '0.72rem' }}>{opt.name}</span>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
                                        <span className="badge badge-neutral">{opt.sector}</span>
                                        <span className="badge badge-violet">Lot: {opt.lotSize}</span>
                                    </div>
                                </div>
                            )}
                        />
                        {form.fnoInstrument && FNO_LOT_SIZE[form.fnoInstrument] && (
                            <div style={{ fontSize: '0.72rem', color: 'var(--hover)', marginTop: '0.25rem' }}>
                                Lot size: <strong>{FNO_LOT_SIZE[form.fnoInstrument]}</strong> shares/lot
                            </div>
                        )}
                    </div>

                    <FormRow>
                        <div className="form-group">
                            <label className="form-label">Direction</label>
                            <div className="toggle-group">
                                <button type="button" className={form.direction === 'long' ? 'active' : ''} onClick={() => set('direction', 'long')}>▲ Long</button>
                                <button type="button" className={form.direction === 'short' ? 'active' : ''} onClick={() => set('direction', 'short')}>▼ Short</button>
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">No. of Lots</label>
                            <input className="form-input" type="number" min="1" placeholder="1" value={form.lots} onChange={e => set('lots', e.target.value)} required />
                        </div>
                    </FormRow>

                    <div className="form-group">
                        <label className="form-label">Expiry</label>
                        <select className="form-select" value={form.expiry} onChange={e => set('expiry', e.target.value)}>
                            <option value="">Select expiry...</option>
                            {getExpiryOptions().map(e => <option key={e} value={e}>{e}</option>)}
                        </select>
                    </div>

                    <FormRow>
                        <div className="form-group">
                            <label className="form-label">Entry Price (₹)</label>
                            <input className="form-input" type="number" step="any" placeholder="24000" value={form.entry} onChange={e => set('entry', e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Exit Price (₹)</label>
                            <input className="form-input" type="number" step="any" placeholder="24500" value={form.exit} onChange={e => set('exit', e.target.value)} required />
                        </div>
                    </FormRow>

                    <div className="form-group">
                        <label className="form-label">Risk %</label>
                        <input className="form-input" type="number" step="any" placeholder="1.0" value={form.riskPct} onChange={e => set('riskPct', e.target.value)} />
                    </div>
                </>)}

                {/* ══════════════════════════════════════════════════════════════════ */}
                {/* ── INDIAN: OPTIONS (single leg) ── */}
                {/* ══════════════════════════════════════════════════════════════════ */}
                {form.market === 'indian' && form.segment === 'options' && (<>
                    <div className="form-group">
                        <label className="form-label">Filter by Sector</label>
                        <select className="form-select" value={sectorFilter} onChange={e => setSectorFilter(e.target.value)}>
                            <option value="All">All Sectors</option>
                            {FNO_SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Underlying (F&O Stock / Index)</label>
                        <InstrumentSearch
                            value={form.fnoInstrument}
                            onChange={v => { set('fnoInstrument', v); if (FNO_LOT_SIZE[v]) set('lotSize', FNO_LOT_SIZE[v]); }}
                            options={fnoOptions}
                            placeholder="Search NIFTY, BANKNIFTY, RELIANCE..."
                            renderOption={opt => (
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem' }}>
                                    <div>
                                        <span style={{ fontWeight: 700 }}>{opt.symbol}</span>
                                        <span style={{ color: 'var(--text-3)', marginLeft: 8, fontSize: '0.72rem' }}>{opt.name}</span>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
                                        <span className="badge badge-neutral">{opt.sector}</span>
                                        <span className="badge badge-violet">Lot: {opt.lotSize}</span>
                                    </div>
                                </div>
                            )}
                        />
                    </div>

                    <FormRow cols={3}>
                        <div className="form-group">
                            <label className="form-label">Option Type</label>
                            <div className="toggle-group">
                                <button type="button" className={form.optionType === 'CE (Call)' ? 'active' : ''} onClick={() => set('optionType', 'CE (Call)')}>CE</button>
                                <button type="button" className={form.optionType === 'PE (Put)' ? 'active' : ''} onClick={() => set('optionType', 'PE (Put)')}>PE</button>
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Direction</label>
                            <div className="toggle-group">
                                <button type="button" className={form.direction === 'long' ? 'active' : ''} onClick={() => set('direction', 'long')}>Buy</button>
                                <button type="button" className={form.direction === 'short' ? 'active' : ''} onClick={() => set('direction', 'short')}>Sell</button>
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">No. of Lots</label>
                            <input className="form-input" type="number" min="1" placeholder="1" value={form.lots} onChange={e => set('lots', e.target.value)} required />
                        </div>
                    </FormRow>

                    <FormRow>
                        <div className="form-group">
                            <label className="form-label">Strike Price (₹)</label>
                            <input className="form-input" type="number" step="any" placeholder="24500" value={form.strike} onChange={e => set('strike', e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Expiry</label>
                            <select className="form-select" value={form.expiry} onChange={e => set('expiry', e.target.value)}>
                                <option value="">Select expiry...</option>
                                {getExpiryOptions().map(e => <option key={e} value={e}>{e}</option>)}
                            </select>
                        </div>
                    </FormRow>

                    <FormRow>
                        <div className="form-group">
                            <label className="form-label">Entry Premium (₹)</label>
                            <input className="form-input" type="number" step="any" placeholder="120" value={form.entryPremium} onChange={e => set('entryPremium', e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Exit Premium (₹)</label>
                            <input className="form-input" type="number" step="any" placeholder="200" value={form.exitPremium} onChange={e => set('exitPremium', e.target.value)} required />
                        </div>
                    </FormRow>

                    {form.fnoInstrument && FNO_LOT_SIZE[form.fnoInstrument] && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--hover)' }}>
                            Lot size: <strong>{FNO_LOT_SIZE[form.fnoInstrument]}</strong> shares — Total qty: {parseInt(form.lots || 1) * FNO_LOT_SIZE[form.fnoInstrument]} shares
                        </div>
                    )}
                </>)}

                {/* ══════════════════════════════════════════════════════════════════ */}
                {/* ── INDIAN: CREDIT SPREAD ── */}
                {/* ══════════════════════════════════════════════════════════════════ */}
                {form.market === 'indian' && form.segment === 'credit_spread' && (
                    <CreditSpreadFields form={form} set={set} fnoOptions={fnoOptions} />
                )}

                {/* ══════════════════════════════════════════════════════════════════ */}
                {/* ── LIVE PREVIEW (non-spread) ── */}
                {/* ══════════════════════════════════════════════════════════════════ */}
                {form.segment !== 'credit_spread' && liveDisplay && (
                    <LivePreview items={liveDisplay} />
                )}

                {/* ── Setup ── */}
                <div className="form-group">
                    <label className="form-label">Setup Type</label>
                    <select className="form-select" value={form.setup} onChange={e => set('setup', e.target.value)}>
                        <option value="">Select setup...</option>
                        {setupList.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>

                {/* ── Discipline Flags ── */}
                <div className="divider" />
                <SectionLabel>Discipline Flags</SectionLabel>
                <FormRow cols={3}>
                    <div className="form-group">
                        <label className="form-label">Followed Plan?</label>
                        <ToggleYN value={form.followedPlan} onChange={v => set('followedPlan', v)} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Revenge Trade?</label>
                        <ToggleYN value={form.revengeTrade} onChange={v => set('revengeTrade', v)} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Impulse Trade?</label>
                        <ToggleYN value={form.impulseTrade} onChange={v => set('impulseTrade', v)} />
                    </div>
                </FormRow>

                {/* ── Emotional State ── */}
                <FormRow>
                    <div className="form-group">
                        <label className="form-label">Emotion Before</label>
                        <select className="form-select" value={form.emotionBefore} onChange={e => set('emotionBefore', e.target.value)}>
                            {EMOTIONAL_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Emotion After</label>
                        <select className="form-select" value={form.emotionAfter} onChange={e => set('emotionAfter', e.target.value)}>
                            {EMOTIONAL_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                </FormRow>

                {/* ── Notes ── */}
                <div className="form-group">
                    <label className="form-label">Notes</label>
                    <textarea
                        className="form-textarea"
                        placeholder="What happened? What did you learn?"
                        value={form.notes}
                        onChange={e => set('notes', e.target.value)}
                    />
                </div>

                {/* ── Screenshot ── */}
                <div className="form-group">
                    <label className="form-label">Screenshot</label>
                    {preview64 ? (
                        <div style={{ position: 'relative' }}>
                            <img src={preview64} alt="chart" style={{ width: '100%', maxHeight: 160, objectFit: 'cover', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }} />
                            <button type="button" onClick={() => { setPreview(null); set('screenshot', null); }}
                                style={{ position: 'absolute', top: 6, right: 6, background: 'rgba(0,0,0,0.7)', border: 'none', borderRadius: '50%', width: 24, height: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                                <X size={13} />
                            </button>
                        </div>
                    ) : (
                        <label className="file-input-wrap">
                            <input type="file" accept="image/*" ref={fileRef} onChange={handleFile} />
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
                                <Upload size={20} style={{ opacity: 0.5 }} />
                                <span>Click to upload chart screenshot</span>
                                <span style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>PNG, JPG, WebP</span>
                            </div>
                        </label>
                    )}
                </div>

                {/* ── Submit ── */}
                <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={submitting || success}
                    style={{ width: '100%', justifyContent: 'center', padding: '0.75rem', fontSize: '0.95rem', marginTop: '0.25rem' }}
                >
                    {success ? '✓ Trade Logged!' : submitting
                        ? <span style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                        : 'Log Trade →'}
                </button>
            </form>
        </div>
    );
}
