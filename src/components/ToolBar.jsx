import React from 'react';
import '../styles/Toolbar.css';

export default function Toolbar({ onOpen }) {
    return (
        <header className="toolbar">
            <div className="toolbar-actions">
                <button onClick={() => onOpen('add')}>Add</button>
                <button onClick={() => onOpen('edit')}>Edit</button>
                <button onClick={() => onOpen('delete')}>Delete</button>
            </div>
            <div className="toolbar-search">
                <span aria-hidden="true">≡</span>
                <input type="search" aria-label="Search locations" placeholder="Search gyms..." />
                <button type="button" aria-label="Search">⌕</button>
            </div>
        </header>
    );
}