import { supabase } from '../lib/supabase';
import { getUser } from './auth';

// read
export async function getSearchHistory() {
    const { data, error } = await supabase
        .from('search_history')
        .select('*')
        .order('searched_at', { ascending: false });

    if (error) throw error;

    return data;
}

// create
export async function addSearchHistory(query, placeId = null) {
    const user = await getUser();

    const { error } = await supabase
        .from('search_history')
        .insert({
            user_id: user.id,
            search_query: query,
            place_id: placeId
        });

    if (error) throw error;
}

// delete
export async function deleteSearchHistory(id) {
    const { error } = await supabase
        .from('search_history')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// delete all
export async function clearSearchHistory() {
    const user = await getUser();

    const { error } = await supabase
        .from('search_history')
        .delete()
        .eq('user_id', user.id);

    if (error) throw error;
}