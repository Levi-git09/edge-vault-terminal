// ── localStorage helpers scoped per user ──
import { userKey } from '../context/AuthContext';

export function loadData(email, suffix, defaultVal = []) {
    try {
        const raw = localStorage.getItem(userKey(email, suffix));
        return raw ? JSON.parse(raw) : defaultVal;
    } catch {
        return defaultVal;
    }
}

export function saveData(email, suffix, data) {
    localStorage.setItem(userKey(email, suffix), JSON.stringify(data));
}
