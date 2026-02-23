import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { loadData, saveData } from './utils/storage';
import AuthPage from './pages/AuthPage';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import TradePage from './pages/TradePage';
import HabitTracker from './pages/HabitTracker';
import Navbar from './components/Navbar';

// ── App entry — decides: landing | auth | app ─────────────────────────────
function AppInner() {
    const { currentUser } = useAuth();

    // authMode: null = landing, 'signin' | 'signup' = auth screen
    const [authMode, setAuthMode] = useState(null);

    // If user is already logged in, go straight to the shell
    if (currentUser) return <AppShell user={currentUser} />;

    // Auth screen (shown after "Enter the Vault" or "Sign In")
    if (authMode !== null) {
        return (
            <div style={{ animation: 'fadeIn 0.45s ease forwards' }}>
                <AuthPage
                    initialMode={authMode}
                    onBack={() => setAuthMode(null)}
                />
            </div>
        );
    }

    // Landing page (default public view)
    return (
        <div style={{ animation: 'fadeIn 0.4s ease forwards' }}>
            <LandingPage onAuth={(mode) => setAuthMode(mode)} />
        </div>
    );
}

// ── Authenticated app shell ──────────────────────────────────────────────────
function AppShell({ user }) {
    const [view, setView] = useState('dashboard');
    const [trades, setTrades] = useState(() => loadData(user.email, 'trades', []));

    useEffect(() => {
        saveData(user.email, 'trades', trades);
    }, [trades, user.email]);

    const addTrade = (trade) => setTrades(prev => [trade, ...prev]);
    const deleteTrade = (id) => setTrades(prev => prev.filter(t => t.id !== id));

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
            <Navbar view={view} onNavigate={setView} />

            <main className="container" style={{ paddingBottom: '4rem' }}>
                {view === 'dashboard' && <Dashboard trades={trades} onNavigate={setView} />}
                {view === 'tradelog' && <TradePage trades={trades} onAddTrade={addTrade} onDeleteTrade={deleteTrade} />}
                {view === 'habits' && <HabitTracker />}
            </main>

            <footer style={{
                textAlign: 'center', color: 'var(--text-3)', padding: '1.5rem',
                borderTop: '1px solid var(--border)', fontSize: '0.78rem', letterSpacing: '0.06em',
            }}>
                ⚔ EDGE VAULT TERMINAL — Discipline is the edge.
            </footer>
        </div>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <AppInner />
        </AuthProvider>
    );
}
