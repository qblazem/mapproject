import React, { useState } from 'react';
import { signIn, signUp } from '../services/auth.js';
import '../styles/Login.css';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [register, setRegister] = useState(false);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        try {
            if (register) {
                const data = await signUp(email, password);

                if (!data.session) {
                    setMessage('Check your email to confirm your account.');
                }
            } else {
                await signIn(email, password);
            }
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
                <h2>{register ? 'Create Account' : 'Sign In'}</h2>

                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                />

                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    minLength={6}
                />

                {message && <p>{message}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? 'Please wait...' :
                        register ? 'Register' : 'Login'}
                </button>

                <button
                    type="button"
                    onClick={() => {
                        setRegister(!register);
                        setMessage('');
                    }}
                >
                    {register
                        ? 'Already have an account?'
                        : 'Create an account'}
                </button>
            </form>
        </main>
    );
}