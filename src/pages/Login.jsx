import React, { useState } from 'react';
import { signIn } from '../services/auth.js';
import '../styles/Login.css';

export default function Login({ onRegister }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        try {
            await signIn(email.trim(), password);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="login-page">
            <form className="login-form" onSubmit={handleSubmit}>
                <h1>Gym Map</h1>
                <h2>Sign In</h2>

                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                />

                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    minLength={6}
                />

                {message && <p role="alert">{message}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? 'Please wait...' : 'Login'}
                </button>

                <button
                    type="button"
                    onClick={onRegister}
                    disabled={loading}
                >
                    Create an account
                </button>
            </form>
        </main>
    );
}