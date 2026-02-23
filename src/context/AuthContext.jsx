// ── AuthContext — stores users & sessions in localStorage ──
import React, { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

// keys
const USERS_KEY = 'evt-users';
const SESSION_KEY = 'evt-session';

function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; }
    catch { return {}; }
}
function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}
function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)); }
    catch { return null; }
}
function saveSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}
function clearSession() {
    localStorage.removeItem(SESSION_KEY);
}

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(() => getSession());

    const register = useCallback((email, password) => {
        const users = getUsers();
        if (users[email]) return { error: 'Account already exists with this email.' };
        const user = { email, name: email.split('@')[0] };
        users[email] = { password, profile: user };
        saveUsers(users);
        saveSession(user);
        setCurrentUser(user);
        return { success: true };
    }, []);

    const login = useCallback((email, password) => {
        const users = getUsers();
        const record = users[email];
        if (!record) return { error: 'No account found with this email.' };
        if (record.password !== password) return { error: 'Incorrect password.' };
        saveSession(record.profile);
        setCurrentUser(record.profile);
        return { success: true };
    }, []);

    const logout = useCallback(() => {
        clearSession();
        setCurrentUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ currentUser, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}

// ── Per-user data helpers ──
export function userKey(email, suffix) {
    return `evt-${suffix}-${email}`;
}
