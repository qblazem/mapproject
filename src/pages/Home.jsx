import React, { useState } from 'react';
import Toolbar from '../components/Toolbar.jsx';
import Sidebar from '../components/Sidebar.jsx';
import MapView from '../components/MapView.jsx';
import GymDialog from '../components/GymDialog.jsx';
import '../styles/Home.css'

export default function Home() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [dialog, setDialog] = useState(null);

    return (
        <main className="home-page">
            <Toolbar onOpen={setDialog} />
            <div className="home-content">
                {sidebarOpen && <Sidebar onOpen={setDialog} />}
                <button className="sidebar-toggle" type="button"
                        aria-label={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
                        aria-expanded={sidebarOpen}
                        onClick={() => setSidebarOpen(!sidebarOpen)}>
                    {sidebarOpen ? '‹' : '›'}
                </button>
                <MapView />
            </div>
            {dialog && <GymDialog type={dialog} onClose={() => setDialog(null)} />}
        </main>
    );
}