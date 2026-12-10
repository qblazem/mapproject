import React, { useState, useEffect } from 'react';
import Sidebar from '../components/SideBar.jsx';
import MapView from '../components/MapView.jsx';
import GymDialog from '../components/GymDialog.jsx';
import { searchLocation, getPlaceDetails } from '../services/maps.js';
import {
    getSavedLocations,
    saveLocation,
    updateLocation,
    deleteLocation
} from '../services/locations.js';
import { signOut } from '../services/auth.js';
import '../styles/Home.css';

export default function Home() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [dialog, setDialog] = useState(null);
    const [gyms, setGyms] = useState([]);
    const [results, setResults] = useState([]);
    const [selectedGym, setSelectedGym] = useState(null);
    const [searching, setSearching] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [error, setError] = useState('');

    async function loadGyms() {
        const savedGyms = await getSavedLocations();

        const updatedGyms = await Promise.all(
            savedGyms.map(async gym => {
                try {
                    const place = await getPlaceDetails(gym.place_id);

                    return {
                        ...gym,
                        name: gym.custom_name || place.displayName,
                        address: place.formattedAddress,
                        location: place.location
                    };
                } catch (error) {
                    console.error(error);

                    return {
                        ...gym,
                        name: gym.custom_name || 'Unknown gym'
                    };
                }
            })
        );

        setGyms(updatedGyms);
    }

    useEffect(() => {
        loadGyms().catch(error => setError(error.message));
    }, []);

    async function handleSearch(query) {
        setError('');
        setSearching(true);
        setSearchQuery(query);
        setResults([]);

        try {
            const places = await searchLocation(query);
            setResults(places || []);
            setSelectedGym(null);
        } catch (error) {
            setError(error.message);
            setSearchQuery('');
        } finally {
            setSearching(false);
        }
    }

    function openDialog(type, gym = null) {
        setDialog({ type, gym });
    }

    async function handleSave({ name, rating, place }) {
        const { type, gym } = dialog;

        if (type === 'add') {
            await saveLocation(place.id, name, rating);
        }

        if (type === 'edit') {
            await updateLocation(gym.id, name, rating);
        }

        if (type === 'delete') {
            await deleteLocation(gym.id);
            setSelectedGym(null);
        }

        setDialog(null);
        await loadGyms();
    }

    return (
        <main className="home-page">
            <header className="home-header">
                <h2>Gym Map</h2>
                <button onClick={() => signOut().catch(console.error)}>
                    Logout
                </button>
            </header>

            {error && <p role="alert">{error}</p>}

            <div className="home-content">
                {sidebarOpen && (
                    <Sidebar
                        gyms={gyms}
                        results={results}
                        searching={searching}
                        searchQuery={searchQuery}
                        onSearch={handleSearch}
                        onClearSearch={() => {
                            setResults([]);
                            setSearchQuery('');
                            setSelectedGym(null);
                        }}
                        onSelect={setSelectedGym}
                        onOpen={openDialog}
                    />
                )}

                <button
                    className="sidebar-toggle"
                    type="button"
                    aria-label={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
                    aria-expanded={sidebarOpen}
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                >
                    {sidebarOpen ? '‹' : '›'}
                </button>

                <MapView
                    gyms={gyms}
                    results={results}
                    selectedGym={selectedGym}
                    onSelect={setSelectedGym}
                />
            </div>

            {dialog && (
                <GymDialog
                    type={dialog.type}
                    gym={dialog.gym}
                    onSave={handleSave}
                    onClose={() => setDialog(null)}
                />
            )}
        </main>
    );
}