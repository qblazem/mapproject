import React, { useEffect, useState } from 'react';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import { supabase } from './lib/supabase.js';

export default function App() {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);
    const [register, setRegister] = useState(false);

    useEffect(() => {
        supabase.auth.getSession().then(({ data }) => {
            setSession(data.session);
            setLoading(false);
        });

        const { data: { subscription } } =
            supabase.auth.onAuthStateChange((event, session) => {
                setSession(session);
                if (session) setRegister(false);
            });

        return () => subscription.unsubscribe();
    }, []);

    if (loading) {
        return <p>Loading...</p>;
    }

    if (session) return <Home />;

    return register
        ? <Register onLogin={() => setRegister(false)} />
        : <Login onRegister={() => setRegister(true)} />;
}
