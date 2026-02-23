import React, { useState, useMemo } from 'react';
import TradeCard from './TradeCard';
import { BookOpen, Search, SlidersHorizontal } from 'lucide-react';

export default function TradeList({ trades, onDelete }) {
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all'); // all | win | loss
    const [sort, setSort] = useState('newest'); // newest | oldest | pnl-desc | pnl-asc | disc-desc

    const processed = useMemo(() => {
        let t = [...trades];

        // search
        if (search) {
            const q = search.toLowerCase();
            t = t.filter(x =>
                x.instrument?.toLowerCase().includes(q) ||
                x.setup?.toLowerCase().includes(q) ||
                x.notes?.toLowerCase().includes(q)
            );
        }

        // filter
        if (filter === 'win') t = t.filter(x => x.pnl > 0);
        if (filter === 'loss') t = t.filter(x => x.pnl <= 0);

        // sort
        if (sort === 'newest') t.sort((a, b) => new Date(b.date) - new Date(a.date));
        if (sort === 'oldest') t.sort((a, b) => new Date(a.date) - new Date(b.date));
        if (sort === 'pnl-desc') t.sort((a, b) => b.pnl - a.pnl);
        if (sort === 'pnl-asc') t.sort((a, b) => a.pnl - b.pnl);
        if (sort === 'disc-desc') t.sort((a, b) => (b.disciplineScore ?? 0) - (a.disciplineScore ?? 0));

        return t;
    }, [trades, search, filter, sort]);

    const wins = trades.filter(t => t.pnl > 0).length;
    const losses = trades.filter(t => t.pnl <= 0).length;

    return (
        <div>
            {/* Controls */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                {/* Search */}
                <div style={{ flex: 1, minWidth: 180, position: 'relative' }}>
                    <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
                    <input
                        className="form-input"
                        placeholder="Search instrument, setup..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        style={{ paddingLeft: '2rem' }}
                    />
                </div>

                {/* Filter pills */}
                <div style={{ display: 'flex', gap: '0.3rem' }}>
                    {[
                        { id: 'all', label: `All (${trades.length})` },
                        { id: 'win', label: `Wins (${wins})` },
                        { id: 'loss', label: `Losses (${losses})` },
                    ].map(f => (
                        <button
                            key={f.id}
                            onClick={() => setFilter(f.id)}
                            className={`btn btn-sm ${filter === f.id ? 'btn-primary' : 'btn-ghost'}`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>

                {/* Sort */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <SlidersHorizontal size={13} color="var(--text-3)" />
                    <select
                        className="form-select"
                        value={sort}
                        onChange={e => setSort(e.target.value)}
                        style={{ padding: '0.35rem 0.6rem', fontSize: '0.8rem', width: 'auto' }}
                    >
                        <option value="newest">Newest</option>
                        <option value="oldest">Oldest</option>
                        <option value="pnl-desc">P&L ↑</option>
                        <option value="pnl-asc">P&L ↓</option>
                        <option value="disc-desc">Discipline ↑</option>
                    </select>
                </div>
            </div>

            {/* Trade cards */}
            {processed.length === 0 ? (
                <div className="empty-state">
                    <BookOpen size={40} />
                    <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>
                        {trades.length === 0 ? 'No trades logged yet' : 'No trades match your filter'}
                    </span>
                    <span style={{ fontSize: '0.82rem' }}>
                        {trades.length === 0 ? 'Log your first trade using the form' : 'Try adjusting your search or filter'}
                    </span>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {processed.map(trade => (
                        <TradeCard key={trade.id} trade={trade} onDelete={onDelete} />
                    ))}
                </div>
            )}
        </div>
    );
}
