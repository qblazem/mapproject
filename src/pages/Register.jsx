import React, { useState } from 'react';
import { signUp } from '../services/auth.js';
import '../styles/Login.css';

export default function Register({ onLogin }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [registered, setRegistered] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);
        try {
            const data = await signUp(email.trim(), password);
            if (!data.session) setRegistered(true);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="login-page">
            <form className="login-form" onSubmit={handleSubmit}>
                <h1>Gym Map</h1>
                <h2>Create account</h2>
                {registered ? (
                    <p role="status">Check your email to confirm your account, then sign in.</p>
                ) : (
                    <>
                        <label htmlFor="register-email">Email</label>
                        <input id="register-email" type="email" autoComplete="email"
                            value={email} onChange={e => setEmail(e.target.value)} required />
                        <label htmlFor="register-password">Password</label>
                        <input id="register-password" type="password" autoComplete="new-password"
                            value={password} onChange={e => setPassword(e.target.value)}
                            required minLength={6} />
                        <label htmlFor="confirm-password">Confirm password</label>
                        <input id="confirm-password" type="password" autoComplete="new-password"
                            value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                            required minLength={6} />
                        {error && <p role="alert">{error}</p>}
                        <button type="submit" disabled={loading}>
                            {loading ? 'Creating account...' : 'Register'}
                        </button>
                    </>
                )}
                <button type="button" onClick={onLogin} disabled={loading}>
                    {registered ? 'Back to login' : 'Already have an account? Sign in'}
                </button>
            </form>
        </main>
    );
}
