import { supabase } from '../lib/supabase';

export async function signIn(email, password) {
    const { data, error } = await supabase.auth
        .signInWithPassword({ email, password });

    if (error) throw error;

    return data;
}

export async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;
}

export async function signUp(email, password) {
    const { data, error } = await supabase.auth
        .signUp({ email, password });

    if (error) throw error;

    return data;
}

export async function getUser() {
    const { data, error } = await supabase.auth.getUser();

    if (error) throw error;
    if (!data.user) throw new Error('Not signed in');

    return data.user;
}