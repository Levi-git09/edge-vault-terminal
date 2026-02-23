// ── Trade computation utilities ──

/**
 * Calculate P&L based on market type
 */
export function calcPnL(market, entry, exit, size, contractSize = 100000) {
    if (!entry || !exit || !size) return 0;
    const e = parseFloat(entry), x = parseFloat(exit), s = parseFloat(size);
    if (isNaN(e) || isNaN(x) || isNaN(s)) return 0;

    if (market === 'forex') {
        // Pip value = (0.0001 / exchange_rate) * lot_size * contract_size  — simplified:
        // For most pairs, 1 pip = 0.0001 price move; profit in quote currency
        const pips = (x - e) / 0.0001;
        const pipValue = 0.0001 * s * contractSize;
        return pips * pipValue;
    } else {
        // Indian market: (exit - entry) * qty
        return (x - e) * s;
    }
}

/**
 * Calculate Risk:Reward ratio
 * RR = |exit - entry| / risk_per_trade
 * If riskPct is provided with entry: risk = entry * riskPct / 100
 */
export function calcRR(entry, exit, riskPct) {
    const e = parseFloat(entry), x = parseFloat(exit), r = parseFloat(riskPct);
    if (isNaN(e) || isNaN(x) || isNaN(r) || r === 0) return null;
    const reward = Math.abs(x - e);
    const riskAmt = e * r / 100;
    if (riskAmt === 0) return null;
    return +(reward / riskAmt).toFixed(2);
}

/**
 * Discipline score: starts at 100, deduct for bad flags
 *  -20 if didn't follow plan
 *  -20 if revenge trade
 *  -20 if impulse trade
 */
export function calcDisciplineScore(followedPlan, revengeTrade, impulseTrade) {
    let score = 100;
    if (!followedPlan) score -= 20;
    if (revengeTrade) score -= 20;
    if (impulseTrade) score -= 20;
    return Math.max(0, score);
}

/**
 * Win rate from trades array (percentage)
 */
export function calcWinRate(trades) {
    if (!trades.length) return 0;
    const wins = trades.filter(t => t.pnl > 0).length;
    return +((wins / trades.length) * 100).toFixed(1);
}

/**
 * Average of a field across trades
 */
export function avg(trades, field) {
    if (!trades.length) return 0;
    const vals = trades.map(t => parseFloat(t[field])).filter(v => !isNaN(v));
    if (!vals.length) return 0;
    return +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2);
}

/**
 * Format currency number
 */
export function fmt(n, decimals = 2) {
    if (n == null || isNaN(n)) return '—';
    const abs = Math.abs(n);
    const sign = n < 0 ? '-' : n > 0 ? '+' : '';
    if (abs >= 1_00_000) return `${sign}₹${(abs / 1_00_000).toFixed(2)}L`;
    if (abs >= 1000) return `${sign}₹${abs.toFixed(decimals)}`;
    return `${sign}₹${abs.toFixed(decimals)}`;
}

export function fmtForex(n) {
    if (n == null || isNaN(n)) return '—';
    const sign = n < 0 ? '-' : n > 0 ? '+' : '';
    return `${sign}$${Math.abs(n).toFixed(2)}`;
}

/**
 * Get discipline badge class
 */
export function discClass(score) {
    if (score >= 80) return 'disc-high';
    if (score >= 50) return 'disc-mid';
    return 'disc-low';
}

/**
 * Format date string
 */
export function fmtDate(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

/**
 * Today's date as YYYY-MM-DD
 */
export function today() {
    return new Date().toISOString().slice(0, 10);
}
