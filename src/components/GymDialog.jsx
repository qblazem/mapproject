import React, { useState } from 'react';
import { searchLocation } from '../services/maps.js';
import '../styles/GymDialog.css';

export default function GymDialog({
                                      type,
                                      gym,
                                      onSave,
                                      onClose
                                  }) {
    const [selectedPlace, setSelectedPlace] = useState(gym);
    const [name, setName] = useState(
        gym?.custom_name || gym?.name || gym?.displayName || ''
    );
    const [rating, setRating] = useState(gym?.rating || '');
    const [query, setQuery] = useState('');
    const [places, setPlaces] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const isDelete = type === 'delete';

    const title = {
        add: 'Add gym',
        edit: 'Edit gym',
        delete: 'Delete gym'
    }[type];

    async function findPlaces() {
        if (!query.trim()) return;

        setError('');
        setLoading(true);

        try {
            setPlaces(await searchLocation(query) || []);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    function selectPlace(place) {
        setSelectedPlace(place);
        setName(place.displayName);
        setPlaces([]);
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (type === 'add' && !selectedPlace) {
            setError('Select a gym first.');
            return;
        }

        setError('');
        setLoading(true);

        try {
            await onSave({
                name: name.trim() || null,
                rating: rating ? Number(rating) : null,
                place: selectedPlace
            });
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="dialog-overlay" onClick={onClose}>
            <section
                className="gym-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="dialog-title"
                onClick={event => event.stopPropagation()}
            >
                <h2 id="dialog-title">{title}</h2>

                <form onSubmit={handleSubmit}>
                    {isDelete ? (
                        <p>
                            Are you sure you want to delete {name}?
                        </p>
                    ) : (
                        <>
                            {type === 'add' && !selectedPlace && (
                                <>
                                    <label className="dialog-field">
                                        Find a gym
                                        <input
                                            type="search"
                                            value={query}
                                            onChange={event => setQuery(event.target.value)}
                                        />
                                    </label>

                                    <button
                                        type="button"
                                        onClick={findPlaces}
                                        disabled={loading}
                                    >
                                        Search
                                    </button>

                                    {places.map(place => (
                                        <button
                                            key={place.id}
                                            type="button"
                                            onClick={() => selectPlace(place)}
                                        >
                                            {place.displayName}
                                            {' - '}
                                            {place.formattedAddress}
                                        </button>
                                    ))}
                                </>
                            )}

                            <label className="dialog-field">
                                Name
                                <input
                                    type="text"
                                    value={name}
                                    onChange={event => setName(event.target.value)}
                                />
                            </label>

                            <label className="dialog-field">
                                Address
                                <input
                                    type="text"
                                    value={
                                        selectedPlace?.formattedAddress ||
                                        selectedPlace?.address ||
                                        ''
                                    }
                                    readOnly
                                />
                            </label>

                            <fieldset>
                                <legend>Rating</legend>

                                <div className="rating-options">
                                    {[1, 2, 3, 4, 5].map(n => (
                                        <label key={n}>
                                            <input
                                                type="radio"
                                                name="gym-rating"
                                                value={n}
                                                checked={Number(rating) === n}
                                                onChange={() => setRating(n)}
                                            />
                                            {n}★
                                        </label>
                                    ))}
                                </div>
                            </fieldset>
                        </>
                    )}

                    {error && <p role="alert">{error}</p>}

                    <div className="dialog-actions">
                        <button type="button" onClick={onClose}>
                            Cancel
                        </button>

                        <button type="submit" disabled={loading}>
                            {isDelete ? 'Delete' :
                                type === 'add' ? 'Submit' : 'Save changes'}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}