import React, { useState } from 'react';
import '../styles/SideBar.css';

export default function Sidebar({
    gyms,
    results,
    searching,
    onSearch,
    onClearSearch,
    onSelect,
    onOpen
}) {
    const [query, setQuery] = useState('');
    const [sort, setSort] = useState('recent');
    const [minRating, setMinRating] = useState(0);
    const [showFilter, setShowFilter] = useState(false);

    function handleSearch(event) {
        event.preventDefault();

        if (query.trim()) {
            onSearch(query.trim());
        }
    }

    const sortedGyms = gyms
        .filter(gym => (gym.rating || 0) >= minRating)
        .sort((a, b) => {
            if (sort === 'name') {
                return a.name.localeCompare(b.name);
            }

            if (sort === 'rating') {
                return (b.rating || 0) - (a.rating || 0);
            }

            return new Date(b.created_at) - new Date(a.created_at);
        });

    return (
        <aside className="gym-sidebar">
            <div className="sidebar-heading">
                <h2>Saved gyms</h2>
                <span>{gyms.length}</span>
            </div>

            <form className="sidebar-search" onSubmit={handleSearch}>
                <input
                    type="search"
                    aria-label="Search locations"
                    placeholder="Search gyms..."
                    value={query}
                    onChange={event => setQuery(event.target.value)}
                />

                <button type="submit" aria-label="Search">
                    ⌕
                </button>
            </form>

            <div className="sidebar-actions">
                <button onClick={() => onOpen('add')}>
                    Add
                </button>

                <select
                    aria-label="Sort gyms"
                    value={sort}
                    onChange={event => setSort(event.target.value)}
                >
                    <option value="recent">Recent</option>
                    <option value="name">Name</option>
                    <option value="rating">Rating</option>
                </select>

                <button onClick={() => setShowFilter(!showFilter)}>
                    Filter ▾
                </button>
            </div>

            {showFilter && (
                <select
                    value={minRating}
                    onChange={event => setMinRating(Number(event.target.value))}
                >
                    <option value={0}>Any rating</option>
                    <option value={3}>3 stars & up</option>
                    <option value={4}>4 stars & up</option>
                    <option value={5}>5 stars</option>
                </select>
            )}

            <div className="gym-list">
                {searching && <p>Searching...</p>}

                {results.length > 0 && (
                    <>
                        <h3>Search results</h3>

                        <button onClick={onClearSearch}>
                            Clear results
                        </button>

                        {results.map(place => (
                            <article className="gym-item" key={place.id}>
                                <h3>{place.displayName}</h3>
                                <p>{place.formattedAddress}</p>

                                <button onClick={() => onSelect(place)}>
                                    View on map
                                </button>

                                <button onClick={() => onOpen('add', place)}>
                                    Save gym
                                </button>
                            </article>
                        ))}
                    </>
                )}

                <h3>My gyms</h3>

                {sortedGyms.map(gym => (
                    <article className="gym-item" key={gym.id}>
                        <h3>{gym.name}</h3>
                        <p>{gym.address}</p>

                        <div className="gym-rating">
                            {'★'.repeat(gym.rating || 0)}
                            {'☆'.repeat(5 - (gym.rating || 0))}
                        </div>

                        <button onClick={() => onSelect(gym)}>
                            View on map
                        </button>

                        <button onClick={() => onOpen('edit', gym)}>
                            Edit
                        </button>

                        <button onClick={() => onOpen('delete', gym)}>
                            Delete
                        </button>
                    </article>
                ))}

                {gyms.length === 0 && (
                    <p>No saved gyms.</p>
                )}
            </div>
        </aside>
    );
}