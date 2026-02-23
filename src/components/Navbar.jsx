import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, BookOpen, CheckSquare, LogOut, Zap } from 'lucide-react';

const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
    { id: 'tradelog', label: 'Trade Log', Icon: BookOpen },
    { id: 'habits', label: 'Habits', Icon: CheckSquare },
];

export default function Navbar({ view, onNavigate }) {
    const { currentUser, logout } = useAuth();

    return (
        <nav className="navbar">
            {/* Brand */}
            <button
                onClick={() => onNavigate('dashboard')}
                style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', background: 'none', border: 'none', cursor: 'pointer', marginRight: '1.5rem' }}
            >
                <Zap size={18} color="var(--accent)" strokeWidth={2.5} />
                <span className="brand-text" style={{ fontSize: '0.95rem', fontWeight: 900, letterSpacing: '0.08em' }}>
                    EDGE VAULT
                </span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-3)', letterSpacing: '0.12em', marginLeft: '2px' }}>
                    TERMINAL
                </span>
            </button>

            {/* Nav links */}
            <div style={{ display: 'flex', gap: '0.25rem', flex: 1 }}>
                {NAV_ITEMS.map(({ id, label, Icon }) => {
                    const active = view === id;
                    return (
                        <button
                            key={id}
                            onClick={() => onNavigate(id)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '0.4rem',
                                padding: '0.35rem 0.85rem', borderRadius: 'var(--radius)',
                                border: 'none',
                                background: active ? 'var(--accent-dim)' : 'transparent',
                                color: active ? 'var(--accent)' : 'var(--text-2)',
                                fontWeight: 600, fontSize: '0.83rem',
                                transition: 'all var(--transition)',
                                cursor: 'pointer',
                            }}
                            onMouseOver={e => { if (!active) { e.currentTarget.style.background = 'var(--hover-dim)'; e.currentTarget.style.color = 'var(--text)'; } }}
                            onMouseOut={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-2)'; } }}
                        >
                            <Icon size={14} strokeWidth={2} />
                            {label}
                        </button>
                    );
                })}
            </div>

            {/* User + logout */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-2)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--win)', display: 'inline-block' }} />
                    {currentUser?.name}
                </span>
                <button
                    onClick={logout}
                    className="btn btn-ghost btn-sm"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                    title="Log out"
                >
                    <LogOut size={13} strokeWidth={2} />
                    Logout
                </button>
            </div>
        </nav>
    );
}
