import React from 'react';
import Home from './pages/Home.jsx';

import { supabase } from './lib/supabase';

async function testConnection() {
    const { data, error } = await supabase
        .from('saved_locations')
        .select('*');

    console.log(data, error);
}

testConnection();


export default function App() {

    return <Home />;
}
