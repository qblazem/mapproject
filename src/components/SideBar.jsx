import React, {useState, useEffect} from 'react';
import '../styles/Sidebar.css';
import {getSavedLocations} from '../services/locations.js';
import {getPlaceDetails} from "../services/maps.js";

// const gyms = [
//     { name: 'Gym 1', address: '123 Main Street', rating: 4 },
//     { name: 'Gym 2', address: '456 Oak Avenue', rating: 3 },
//     { name: 'Gym 3', address: '789 Center Street', rating: 0 },
// ];

export default function Sidebar({ onOpen }) {
    const [gyms, gymSet] = useState([]);
    useEffect(() => {
        async function loadGyms() {
            const output = await getSavedLocations();
            console.log(output);
            const gymsDetails = await Promise.all(
                output.map(async gym => {
                    const location = await getPlaceDetails(gym.place_id);

                    return {
                        ...gym, name: location.displayName, address: location.formattedAddress
                    };
                })
            );
            gymSet(gymsDetails)
        }

        loadGyms();
    }, [])

    return (
        <aside className="gym-sidebar">
            <div className="sidebar-heading"><h2>Saved gyms</h2><span>{gyms.length}</span></div>
            <div className="sidebar-search">
                <input type="search" aria-label="Search locations" placeholder="Search gyms..." />
                <button type="button" aria-label="Search">⌕</button>
            </div>
            <div className="sidebar-actions">
                <button onClick={() => onOpen('add')}>Add</button>
                <select aria-label="Sort gyms" defaultValue="recent">
                    <option value="recent">Recent</option>
                    <option value="name">Name</option>
                    <option value="rating">Rating</option>
                </select>
                <button onClick={() => onOpen('filter')}>Filter ▾</button>
            </div>

            <div className="gym-list">
                {gyms.map(gym => (
                    <article className="gym-item" key={gym.id}>
                        <h3>{gym.name}</h3>
                        <p>{gym.address}</p>
                        <div className="gym-rating" aria-label={`${gym.rating} out of 5 stars`}>
                            {'★'.repeat(gym.rating)}{'☆'.repeat(5 - gym.rating)}
                        </div>
                        <button onClick={() => onOpen('edit')}>{gym.rating ? 'Edit rating' : 'Add rating'}</button>
                    </article>
                ))}
            </div>
        </aside>
    );
}
