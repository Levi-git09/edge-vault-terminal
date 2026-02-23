import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ initialMode, onBack }) {
    // initialMode: 'signin' → 'login', 'signup' → 'register', default 'login'
    const initTab = initialMode === 'signup' ? 'register' : 'login';
    const [mode, setMode] = useState(initTab);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, register } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (mode === 'register' && password !== confirm) return setError('Passwords do not match.');
        if (password.length < 6) return setError('Password must be at least 6 characters.');
        setLoading(true);
        await new Promise(r => setTimeout(r, 300));
        const result = mode === 'login'
            ? login(email.trim().toLowerCase(), password)
            : register(email.trim().toLowerCase(), password);
        setLoading(false);
        if (result.error) setError(result.error);
    };

    return (
        <div className="auth-bg" style={{ position: 'relative' }}>
            {/* Back to landing */}
            {onBack && (
                <button
                    onClick={onBack}
                    style={{
                        position: 'absolute', top: '1.5rem', left: '1.5rem',
                        background: 'transparent', border: '1px solid rgba(255,255,255,0.1)',
                        color: '#5a5a70', padding: '0.4rem 1rem', borderRadius: 4,
                        fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: 6,
                        transition: 'all 0.25s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.color = '#a0a0b0'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; }}
                    onMouseLeave={e => { e.currentTarget.style.color = '#5a5a70'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
                >
                    ← Back
                </button>
            )}

            <div className="page-enter" style={{ width: '100%', maxWidth: '440px', padding: '1.5rem' }}>
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '2rem' }}>⚔</span>
                        <h1 className="brand-text" style={{ fontSize: '1.75rem', fontWeight: 900, letterSpacing: '-0.03em' }}>
                            EDGE VAULT
                        </h1>
                    </div>
                    <p style={{ color: 'var(--text-2)', fontSize: '0.85rem', letterSpacing: '0.1em' }}>TERMINAL</p>
                    <p style={{ color: 'var(--text-3)', fontSize: '0.8rem', marginTop: '0.5rem' }}>Trading discipline, tracked.</p>
                </div>

                {/* Card */}
                <div className="card card-glass" style={{ padding: '2rem' }}>
                    {/* Tab bar */}
                    <div className="tab-bar" style={{ marginBottom: '1.75rem' }}>
                        {['login', 'register'].map(m => (
                            <button
                                key={m}
                                className={`tab-btn ${mode === m ? 'active' : ''}`}
                                onClick={() => { setMode(m); setError(''); }}
                                style={{ textTransform: 'capitalize' }}
                            >
                                {m === 'login' ? 'Sign In' : 'Create Account'}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input
                                className="form-input" type="email" placeholder="you@example.com"
                                value={email} onChange={e => setEmail(e.target.value)} required autoFocus
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <input
                                className="form-input" type="password" placeholder="••••••••"
                                value={password} onChange={e => setPassword(e.target.value)} required
                            />
                        </div>

                        {mode === 'register' && (
                            <div className="form-group">
                                <label className="form-label">Confirm Password</label>
                                <input
                                    className="form-input" type="password" placeholder="••••••••"
                                    value={confirm} onChange={e => setConfirm(e.target.value)} required
                                />
                            </div>
                        )}

                        {error && (
                            <div style={{
                                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                                borderRadius: 'var(--radius)', padding: '0.65rem 1rem',
                                color: 'var(--loss)', fontSize: '0.85rem',
                            }}>
                                {error}
                            </div>
                        )}

                        <button
                            className="btn btn-primary" type="submit" disabled={loading}
                            style={{ width: '100%', justifyContent: 'center', padding: '0.75rem', fontSize: '0.95rem', marginTop: '0.25rem' }}
                        >
                            {loading ? (
                                <span style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                            ) : (
                                mode === 'login' ? 'Sign In →' : 'Create Account →'
                            )}
                        </button>
                    </form>
                </div>

                <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-3)', fontSize: '0.78rem' }}>
                    Your data is stored locally on this device.
                </p>
            </div>
        </div>
    );
}
