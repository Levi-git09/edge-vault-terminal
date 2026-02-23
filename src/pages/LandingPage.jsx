import React, { useState, useEffect, useRef } from 'react';

// ── Rotating motivational quotes ─────────────────────────────────────────────
const QUOTES = [
    { text: "Discipline is not a punishment. It is the price of precision.", author: "EVT" },
    { text: "The market rewards patience and destroys arrogance.", author: "EVT" },
    { text: "Every loss is a tuition fee. Stop skipping class.", author: "EVT" },
    { text: "Your edge is not the setup. Your edge is execution.", author: "EVT" },
    { text: "Control the risk. Let the market handle the reward.", author: "EVT" },
    { text: "A trader without a journal is a gambler with charts.", author: "EVT" },
    { text: "Fear exits too early. Greed exits too late. Discipline exits right.", author: "EVT" },
];

// ── Animated candlestick canvas ───────────────────────────────────────────────
function CandlestickBg() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        const resize = () => {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        // Generate candles
        const candles = Array.from({ length: 28 }, (_, i) => ({
            x: (i / 27) * canvas.width,
            open: 0.3 + Math.random() * 0.4,
            close: 0.3 + Math.random() * 0.4,
            high: 0,
            low: 0,
            speed: 0.0003 + Math.random() * 0.0002,
            phase: Math.random() * Math.PI * 2,
        }));
        candles.forEach(c => {
            c.high = Math.max(c.open, c.close) + Math.random() * 0.07;
            c.low = Math.min(c.open, c.close) - Math.random() * 0.07;
        });

        let t = 0;
        let raf;

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            t += 1;

            candles.forEach(c => {
                const osc = Math.sin(t * c.speed + c.phase) * 0.06;
                const open = (c.open + osc) * canvas.height;
                const close = (c.close - osc) * canvas.height;
                const high = c.high * canvas.height;
                const low = c.low * canvas.height;
                const bullish = close < open;
                const color = bullish ? 'rgba(16,185,129,0.18)' : 'rgba(177,18,38,0.18)';
                const wkColor = bullish ? 'rgba(16,185,129,0.1)' : 'rgba(177,18,38,0.1)';
                const bodyW = Math.max(8, canvas.width / 50);

                // Wick
                ctx.strokeStyle = wkColor;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(c.x, high);
                ctx.lineTo(c.x, low);
                ctx.stroke();

                // Body
                ctx.fillStyle = color;
                const bodyTop = Math.min(open, close);
                const bodyH = Math.max(2, Math.abs(open - close));
                ctx.fillRect(c.x - bodyW / 2, bodyTop, bodyW, bodyH);
            });

            raf = requestAnimationFrame(draw);
        };

        draw();
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'absolute', inset: 0, width: '100%', height: '100%',
                opacity: 0.55, pointerEvents: 'none',
            }}
        />
    );
}

// ── Intersection observer hook ────────────────────────────────────────────────
function useReveal(threshold = 0.15) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold });
        if (ref.current) obs.observe(ref.current);
        return () => obs.disconnect();
    }, [threshold]);
    return [ref, visible];
}

// ── Mock dashboard preview ────────────────────────────────────────────────────
function MockDashboard() {
    return (
        <div style={{
            background: '#0f0f15', border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 8, overflow: 'hidden',
            boxShadow: '0 40px 120px rgba(0,0,0,0.8), 0 0 0 1px rgba(177,18,38,0.15)',
        }}>
            {/* Mock navbar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0.7rem 1.2rem', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(11,11,15,0.9)' }}>
                <div style={{ width: 28, height: 28, borderRadius: 4, background: 'linear-gradient(135deg,#b11226,#7c3aed)', flexShrink: 0 }} />
                <span style={{ fontSize: '0.8rem', fontWeight: 800, letterSpacing: '0.12em', color: '#f1f1f5' }}>EDGE VAULT</span>
                <div style={{ flex: 1 }} />
                {['DASHBOARD', 'TRADES', 'HABITS'].map(l => (
                    <div key={l} style={{ fontSize: '0.7rem', color: l === 'DASHBOARD' ? '#b11226' : '#5a5a70', fontWeight: 700, letterSpacing: '0.08em', cursor: 'pointer' }}>{l}</div>
                ))}
            </div>
            {/* Stat cards */}
            <div style={{ padding: '1rem 1.2rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '0.6rem', marginBottom: '0.8rem' }}>
                    {[
                        { label: 'NET P&L', val: '+₹48,200', color: '#10b981' },
                        { label: 'WIN RATE', val: '67%', color: '#10b981' },
                        { label: 'DISC SCORE', val: '88', color: '#f59e0b' },
                        { label: 'TRADES', val: '34', color: '#a0a0b0' },
                    ].map(s => (
                        <div key={s.label} style={{ background: '#141419', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 4, padding: '0.7rem 0.8rem' }}>
                            <div style={{ fontFamily: 'monospace', fontSize: '1.1rem', fontWeight: 800, color: s.color }}>{s.val}</div>
                            <div style={{ fontSize: '0.6rem', color: '#5a5a70', fontWeight: 700, letterSpacing: '0.1em', marginTop: 3 }}>{s.label}</div>
                        </div>
                    ))}
                </div>
                {/* Chart strip */}
                <div style={{ background: '#141419', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 4, padding: '0.7rem', marginBottom: '0.8rem', height: 64, display: 'flex', alignItems: 'flex-end', gap: 3 }}>
                    {[32, 48, 38, 60, 52, 70, 55, 62, 78, 65, 72, 80, 68, 85, 92, 76, 88, 95].map((h, i) => (
                        <div key={i} style={{ flex: 1, height: `${h}%`, borderRadius: 2, background: i > 12 ? 'rgba(16,185,129,0.5)' : 'rgba(177,18,38,0.35)', transition: 'height 0.3s' }} />
                    ))}
                </div>
                {/* Mini trade list */}
                {[
                    { sym: 'NIFTY 24800 CE', pnl: '+₹8,400', dir: '▲', win: true },
                    { sym: 'RELIANCE FUTURES', pnl: '-₹3,200', dir: '▼', win: false },
                    { sym: 'EUR/USD', pnl: '+$185', dir: '▲', win: true },
                ].map((r, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.4rem 0.5rem', marginBottom: 4, background: 'rgba(255,255,255,0.02)', borderRadius: 3, borderLeft: `2px solid ${r.win ? '#10b981' : '#ef4444'}` }}>
                        <span style={{ fontSize: '0.7rem', color: r.win ? '#10b981' : '#ef4444' }}>{r.dir}</span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, flex: 1, color: '#a0a0b0' }}>{r.sym}</span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, fontFamily: 'monospace', color: r.win ? '#10b981' : '#ef4444' }}>{r.pnl}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ── Main Landing Page ─────────────────────────────────────────────────────────
export default function LandingPage({ onAuth }) {
    const [quoteIdx, setQuoteIdx] = useState(0);
    const [quoteFade, setQuoteFade] = useState(true);
    const [scrolled, setScrolled] = useState(false);

    const [featRef, featVisible] = useReveal(0.1);
    const [dashRef, dashVisible] = useReveal(0.05);
    const [philRef, philVisible] = useReveal(0.15);

    // Rotating quotes
    useEffect(() => {
        const interval = setInterval(() => {
            setQuoteFade(false);
            setTimeout(() => {
                setQuoteIdx(i => (i + 1) % QUOTES.length);
                setQuoteFade(true);
            }, 500);
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    // Navbar shadow on scroll
    useEffect(() => {
        const handler = () => setScrolled(window.scrollY > 40);
        window.addEventListener('scroll', handler, { passive: true });
        return () => window.removeEventListener('scroll', handler);
    }, []);

    const q = QUOTES[quoteIdx];

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg)', overflowX: 'hidden' }}>

            {/* ── Floating Nav ─────────────────────────────────────────────────── */}
            <nav style={{
                position: 'fixed', top: 0, left: 0, right: 0, zIndex: 999,
                display: 'flex', alignItems: 'center', padding: '0 2rem', height: 60,
                background: scrolled ? 'rgba(11,11,15,0.95)' : 'transparent',
                backdropFilter: scrolled ? 'blur(20px)' : 'none',
                borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : 'none',
                transition: 'all 0.4s ease',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 4, background: 'linear-gradient(135deg,#b11226,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 900 }}>⚔</div>
                    <span style={{ fontSize: '0.88rem', fontWeight: 900, letterSpacing: '0.15em', background: 'linear-gradient(135deg,#f1f1f5,#b11226)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>EDGE VAULT</span>
                </div>
                <div style={{ flex: 1 }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                        onClick={() => onAuth('signin')}
                        style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.12)', color: '#a0a0b0', padding: '0.45rem 1.1rem', borderRadius: 4, fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.25s', letterSpacing: '0.04em' }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(177,18,38,0.5)'; e.currentTarget.style.color = '#f1f1f5'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = '#a0a0b0'; }}
                    >Sign In</button>
                    <button
                        onClick={() => onAuth('signup')}
                        style={{ background: 'var(--accent)', border: 'none', color: '#fff', padding: '0.45rem 1.1rem', borderRadius: 4, fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.25s', letterSpacing: '0.04em', boxShadow: '0 2px 12px rgba(177,18,38,0.4)' }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#c4152b'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(177,18,38,0.5)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(177,18,38,0.4)'; }}
                    >Create Account</button>
                </div>
            </nav>

            {/* ── Section 1: Hero ──────────────────────────────────────────────── */}
            <section style={{
                position: 'relative',
                minHeight: '100vh',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                overflow: 'hidden',
                background: 'radial-gradient(ellipse at 50% 0%, rgba(177,18,38,0.22) 0%, transparent 55%), radial-gradient(ellipse at 80% 100%, rgba(124,58,237,0.12) 0%, transparent 50%), linear-gradient(180deg, #0b0b0f 0%, #12080f 60%, #0b0b0f 100%)',
            }}>
                {/* Animated candlestick background */}
                <CandlestickBg />

                {/* Grid overlay */}
                <div style={{
                    position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.04,
                    backgroundImage: 'linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)',
                    backgroundSize: '60px 60px',
                }} />

                {/* Gradient fade bottom */}
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '30%', background: 'linear-gradient(to bottom, transparent, var(--bg))', pointerEvents: 'none' }} />

                {/* Hero content */}
                <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '0 1.5rem', maxWidth: 720 }}>
                    {/* Eyebrow */}
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: 8,
                        padding: '0.35rem 1rem', borderRadius: 2,
                        border: '1px solid rgba(177,18,38,0.35)', background: 'rgba(177,18,38,0.08)',
                        marginBottom: '2rem', animation: 'fadeIn 0.8s ease forwards',
                    }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#b11226', boxShadow: '0 0 8px rgba(177,18,38,0.8)', flexShrink: 0, display: 'inline-block' }} />
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.18em', color: '#b11226', textTransform: 'uppercase' }}>Personal Trading Command Centre</span>
                    </div>

                    {/* Main title */}
                    <h1 style={{
                        fontSize: 'clamp(3.5rem, 10vw, 7.5rem)',
                        fontWeight: 900,
                        lineHeight: 0.9,
                        letterSpacing: '-0.03em',
                        marginBottom: '0.5rem',
                        animation: 'fadeIn 0.9s ease 0.1s forwards',
                        opacity: 0,
                    }}>
                        <span style={{ display: 'block', background: 'linear-gradient(135deg, #f1f1f5 0%, #c8c8d8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>EDGE</span>
                        <span style={{ display: 'block', background: 'linear-gradient(135deg, #b11226 0%, #8a0d1c 50%, #7c3aed 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>VAULT</span>
                    </h1>
                    <div style={{
                        fontSize: 'clamp(0.85rem, 2.5vw, 1.1rem)',
                        fontWeight: 700,
                        letterSpacing: '0.55em',
                        color: '#5a5a70',
                        textTransform: 'uppercase',
                        marginBottom: '3rem',
                        animation: 'fadeIn 0.9s ease 0.2s forwards',
                        opacity: 0,
                    }}>
                        TERMINAL
                    </div>

                    {/* Rotating quote */}
                    <div style={{
                        minHeight: 72, marginBottom: '2.5rem',
                        animation: 'fadeIn 0.9s ease 0.35s forwards', opacity: 0,
                    }}>
                        <p style={{
                            fontSize: 'clamp(0.95rem, 2vw, 1.15rem)',
                            color: '#a0a0b0', fontStyle: 'italic', lineHeight: 1.6,
                            transition: 'opacity 0.5s ease, transform 0.5s ease',
                            opacity: quoteFade ? 1 : 0,
                            transform: quoteFade ? 'translateY(0)' : 'translateY(8px)',
                        }}>
                            "{q.text}"
                        </p>
                        <div style={{ fontSize: '0.72rem', color: '#3a3a50', fontWeight: 700, letterSpacing: '0.15em', marginTop: '0.5rem', transition: 'opacity 0.5s', opacity: quoteFade ? 1 : 0 }}>— {q.author}</div>
                    </div>

                    {/* CTAs */}
                    <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', animation: 'fadeIn 0.9s ease 0.5s forwards', opacity: 0 }}>
                        <button
                            onClick={() => onAuth('signin')}
                            style={{
                                background: 'linear-gradient(135deg, #b11226, #8a0d1c)',
                                border: 'none', color: '#fff',
                                padding: '0.85rem 2.5rem',
                                borderRadius: 4, fontSize: '0.95rem', fontWeight: 800,
                                cursor: 'pointer', letterSpacing: '0.1em', textTransform: 'uppercase',
                                boxShadow: '0 4px 24px rgba(177,18,38,0.45), 0 0 0 1px rgba(177,18,38,0.2)',
                                transition: 'all 0.3s ease',
                                position: 'relative', overflow: 'hidden',
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.boxShadow = '0 8px 40px rgba(177,18,38,0.6), 0 0 0 1px rgba(177,18,38,0.4)';
                                e.currentTarget.style.transform = 'translateY(-2px)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.boxShadow = '0 4px 24px rgba(177,18,38,0.45), 0 0 0 1px rgba(177,18,38,0.2)';
                                e.currentTarget.style.transform = 'translateY(0)';
                            }}
                        >
                            ⚔ Enter the Vault
                        </button>
                        <button
                            onClick={() => document.getElementById('features-section')?.scrollIntoView({ behavior: 'smooth' })}
                            style={{
                                background: 'transparent', border: '1px solid rgba(255,255,255,0.12)',
                                color: '#a0a0b0', padding: '0.85rem 2rem',
                                borderRadius: 4, fontSize: '0.9rem', fontWeight: 600,
                                cursor: 'pointer', letterSpacing: '0.06em',
                                transition: 'all 0.3s ease',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'; e.currentTarget.style.color = '#f1f1f5'; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = '#a0a0b0'; }}
                        >
                            Explore Features ↓
                        </button>
                    </div>
                </div>

                {/* Scroll indicator */}
                <div style={{
                    position: 'absolute', bottom: '2.5rem', left: '50%', transform: 'translateX(-50%)',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                    animation: 'fadeIn 1s ease 1s forwards', opacity: 0,
                }}>
                    <div style={{ width: 1, height: 48, background: 'linear-gradient(to bottom, transparent, rgba(177,18,38,0.5))', animation: 'pulse-glow 2s ease infinite' }} />
                    <span style={{ fontSize: '0.65rem', letterSpacing: '0.18em', color: '#3a3a50', textTransform: 'uppercase' }}>Scroll</span>
                </div>
            </section>

            {/* ── Section 2: Features ──────────────────────────────────────────── */}
            <section id="features-section" ref={featRef} style={{ padding: '8rem 2rem', background: 'var(--bg)' }}>
                <div style={{ maxWidth: 1100, margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.2em', color: '#b11226', textTransform: 'uppercase', marginBottom: '1rem' }}>Why Edge Vault</div>
                        <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.02em', color: '#f1f1f5' }}>
                            Built for traders who<br />
                            <span style={{ background: 'linear-gradient(135deg,#b11226,#7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>demand precision.</span>
                        </h2>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                        {[
                            {
                                icon: '📊', title: 'Trade Tracking',
                                desc: 'Log every trade across Equity, Futures, Options, Credit Spreads, and Forex. All your data, one place — structured for analysis.',
                                color: '#b11226',
                                delay: 0,
                                points: ['Indian NSE + Global Forex', 'Screenshot attachment', 'Entry/exit/size/expiry'],
                            },
                            {
                                icon: '🎯', title: 'Discipline Scoring',
                                desc: 'Your trade quality is measured, not guessed. Every log generates a Discipline Score from 0–100 based on rule-following and emotional control.',
                                color: '#7c3aed',
                                delay: 100,
                                points: ['Rule adherence tracking', 'Emotion journaling', 'Revenge trade detection'],
                            },
                            {
                                icon: '💠', title: 'Options Spread Calculator',
                                desc: 'Bull Put & Bear Call spreads with live max profit, max loss, breakeven, and net credit — before you log the trade.',
                                color: '#10b981',
                                delay: 200,
                                points: ['Bull Put Spread', 'Bear Call Spread', 'Real-time P&L preview'],
                            },
                        ].map((f, i) => (
                            <div
                                key={f.title}
                                style={{
                                    background: '#141419',
                                    border: `1px solid rgba(255,255,255,0.06)`,
                                    borderRadius: 8, padding: '2rem',
                                    transition: 'all 0.4s ease',
                                    opacity: featVisible ? 1 : 0,
                                    transform: featVisible ? 'translateY(0)' : 'translateY(40px)',
                                    transitionDelay: `${f.delay}ms`,
                                    position: 'relative', overflow: 'hidden',
                                    cursor: 'default',
                                }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.borderColor = `${f.color}40`;
                                    e.currentTarget.style.boxShadow = `0 0 40px ${f.color}18, 0 20px 60px rgba(0,0,0,0.4)`;
                                    e.currentTarget.style.transform = 'translateY(-6px)';
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                                    e.currentTarget.style.boxShadow = 'none';
                                    e.currentTarget.style.transform = featVisible ? 'translateY(0)' : 'translateY(40px)';
                                }}
                            >
                                {/* Glow corner */}
                                <div style={{ position: 'absolute', top: 0, right: 0, width: 120, height: 120, borderRadius: '0 8px 0 120px', background: `radial-gradient(ellipse at top right, ${f.color}12, transparent)`, pointerEvents: 'none' }} />

                                <div style={{ fontSize: '2.2rem', marginBottom: '1rem' }}>{f.icon}</div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f1f1f5', marginBottom: '0.75rem', letterSpacing: '-0.01em' }}>{f.title}</h3>
                                <p style={{ fontSize: '0.88rem', color: '#707080', lineHeight: 1.7, marginBottom: '1.5rem' }}>{f.desc}</p>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                                    {f.points.map(p => (
                                        <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: '#a0a0b0' }}>
                                            <span style={{ width: 4, height: 4, borderRadius: '50%', background: f.color, flexShrink: 0, boxShadow: `0 0 6px ${f.color}` }} />
                                            {p}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Section 3: Dashboard Preview ────────────────────────────────── */}
            <section ref={dashRef} style={{ padding: '6rem 2rem', background: 'linear-gradient(180deg, var(--bg) 0%, #0d0b12 100%)' }}>
                <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
                    <div style={{ opacity: dashVisible ? 1 : 0, transform: dashVisible ? 'translateX(0)' : 'translateX(-40px)', transition: 'all 0.7s ease' }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.2em', color: '#7c3aed', textTransform: 'uppercase', marginBottom: '1rem' }}>Live Preview</div>
                        <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 900, lineHeight: 1.15, letterSpacing: '-0.02em', color: '#f1f1f5', marginBottom: '1.25rem' }}>
                            Your entire trading<br />history at a glance.
                        </h2>
                        <p style={{ fontSize: '0.95rem', color: '#707080', lineHeight: 1.75, marginBottom: '2rem' }}>
                            The dashboard synthesises every trade into actionable insights. Track your equity curve, identify emotional patterns, and benchmark your discipline score over time.
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {[
                                { icon: '📈', text: 'Real-time equity curve across all segments' },
                                { icon: '🧠', text: 'Emotion-to-outcome correlation analysis' },
                                { icon: '🏆', text: 'Rolling discipline score and streak tracking' },
                            ].map(item => (
                                <div key={item.text} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                                    <span style={{ fontSize: '1.1rem' }}>{item.icon}</span>
                                    <span style={{ fontSize: '0.87rem', color: '#a0a0b0', lineHeight: 1.5 }}>{item.text}</span>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={() => onAuth('signup')}
                            style={{
                                marginTop: '2.5rem',
                                background: 'transparent', border: '1px solid rgba(177,18,38,0.45)',
                                color: '#b11226', padding: '0.75rem 1.8rem',
                                borderRadius: 4, fontSize: '0.88rem', fontWeight: 700,
                                cursor: 'pointer', letterSpacing: '0.08em', transition: 'all 0.3s ease',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(177,18,38,0.1)'; e.currentTarget.style.borderColor = '#b11226'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(177,18,38,0.45)'; }}
                        >
                            Start Tracking Free →
                        </button>
                    </div>

                    <div style={{ opacity: dashVisible ? 1 : 0, transform: dashVisible ? 'translateX(0)' : 'translateX(40px)', transition: 'all 0.7s ease 0.15s' }}>
                        <MockDashboard />
                    </div>
                </div>
            </section>

            {/* ── Section 4: Philosophy ────────────────────────────────────────── */}
            <section ref={philRef} style={{
                padding: '10rem 2rem',
                background: 'radial-gradient(ellipse at 50% 50%, rgba(177,18,38,0.08) 0%, transparent 60%), #0b0b0f',
                position: 'relative', overflow: 'hidden',
            }}>
                {/* Large bg text */}
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', fontSize: 'clamp(6rem,20vw,16rem)', fontWeight: 900, letterSpacing: '-0.04em', color: 'rgba(255,255,255,0.02)', whiteSpace: 'nowrap', pointerEvents: 'none', userSelect: 'none' }}>
                    DISCIPLINE
                </div>

                <div style={{ maxWidth: 760, margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
                    <div style={{ opacity: philVisible ? 1 : 0, transform: philVisible ? 'translateY(0)' : 'translateY(40px)', transition: 'all 0.8s ease' }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.2em', color: '#b11226', textTransform: 'uppercase', marginBottom: '2rem' }}>Our Philosophy</div>
                        <blockquote style={{
                            fontSize: 'clamp(1.6rem, 4vw, 2.8rem)',
                            fontWeight: 900, lineHeight: 1.2,
                            letterSpacing: '-0.02em', color: '#f1f1f5',
                            marginBottom: '2.5rem',
                        }}>
                            "The market does not<br />reward talent.<br />
                            <span style={{ background: 'linear-gradient(135deg,#b11226,#7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>It rewards discipline."</span>
                        </blockquote>
                        <p style={{ fontSize: '1rem', color: '#606070', lineHeight: 1.8, maxWidth: 560, margin: '0 auto 3rem' }}>
                            Edge Vault Terminal is not a trade copier or a signal service. It is a mirror.<br /><br />
                            Every log you create reveals who you are as a trader — your patterns, your biases, your strengths, and your blind spots. The data does not lie. Face it.<br /><br />
                            Build your edge through awareness. Execute through discipline. Protect it with a journal.
                        </p>

                        <div style={{ display: 'flex', gap: '3rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                            {[
                                { num: '200+', label: 'F&O Instruments' },
                                { num: '55+', label: 'Forex Pairs' },
                                { num: '100', label: 'Max Disc Score' },
                            ].map(s => (
                                <div key={s.label} style={{ textAlign: 'center' }}>
                                    <div style={{ fontFamily: 'monospace', fontSize: '2.2rem', fontWeight: 900, color: '#f1f1f5' }}>{s.num}</div>
                                    <div style={{ fontSize: '0.72rem', color: '#5a5a70', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: 4 }}>{s.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Section 5: Footer ────────────────────────────────────────────── */}
            <footer style={{
                padding: '3rem 2rem 2.5rem',
                borderTop: '1px solid rgba(255,255,255,0.05)',
                background: '#080810',
            }}>
                <div style={{ maxWidth: 1100, margin: '0 auto' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 28, height: 28, borderRadius: 4, background: 'linear-gradient(135deg,#b11226,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem' }}>⚔</div>
                            <div>
                                <div style={{ fontSize: '0.85rem', fontWeight: 900, letterSpacing: '0.15em', color: '#f1f1f5' }}>EDGE VAULT TERMINAL</div>
                                <div style={{ fontSize: '0.68rem', color: '#3a3a50', letterSpacing: '0.1em' }}>Discipline is the edge.</div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                            {['Features', 'Philosophy', 'Contact', 'Terms', 'Privacy'].map(link => (
                                <span key={link} style={{ fontSize: '0.8rem', color: '#4a4a60', cursor: 'pointer', transition: 'color 0.2s', letterSpacing: '0.04em' }}
                                    onMouseEnter={e => e.currentTarget.style.color = '#a0a0b0'}
                                    onMouseLeave={e => e.currentTarget.style.color = '#4a4a60'}
                                >{link}</span>
                            ))}
                        </div>
                    </div>

                    <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)', marginBottom: '1.5rem' }} />

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.73rem', color: '#2a2a3a', letterSpacing: '0.06em' }}>© 2026 Edge Vault Terminal. All rights reserved.</span>
                        <span style={{ fontSize: '0.73rem', color: '#2a2a3a', letterSpacing: '0.04em' }}>
                            For educational & journaling purposes only. Not financial advice.
                        </span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
