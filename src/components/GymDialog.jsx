import React from 'react';
import '../styles/GymDialog.css';

export default function GymDialog({ type, onClose }) {
    const isFilter = type === 'filter';
    const isDelete = type === 'delete';
    const title = { add: 'Add gym', edit: 'Edit gym', delete: 'Delete gym', filter: 'Filter' }[type];

    return (
        <div className="dialog-overlay" onClick={onClose}>
            <section className="gym-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" onClick={event => event.stopPropagation()}>
                <h2 id="dialog-title">{title}</h2>
                <form onSubmit={event => { event.preventDefault(); onClose(); }}>
                    {isDelete ? <p>Are you sure you want to delete this gym?</p> : isFilter ? (
                        <>
                            <fieldset><legend>Rating</legend>
                                {['Five stars', 'Four stars & up', 'Three stars & up', 'Any rating'].map(rating => <label key={rating}><input type="radio" name="rating" /> {rating}</label>)}
                            </fieldset>
                            <fieldset><legend>Amenities</legend>
                                {['24/7 access', 'Pool', 'Group classes', 'Others'].map(amenity => <label key={amenity}><input type="checkbox" /> {amenity}</label>)}
                            </fieldset>
                        </>
                    ) : (
                        <>
                            <label className="dialog-field">Name<input type="text" /></label>
                            <label className="dialog-field">Address<input type="text" /></label>
                            <label className="dialog-field">Amenities<select defaultValue=""><option value="">Select an amenity</option><option>24/7 access</option><option>Pool</option><option>Group classes</option><option>Others</option></select></label>
                            <fieldset><legend>Rating</legend><div className="rating-options">{[1,2,3,4,5].map(n => <label key={n}><input type="radio" name="gym-rating" value={n} /> {n}★</label>)}</div></fieldset>
                        </>
                    )}
                    <div className="dialog-actions">
                        <button type={isFilter ? 'reset' : 'button'} onClick={isFilter ? undefined : onClose}>{isFilter ? 'Clear' : 'Cancel'}</button>
                        <button type="submit">{isDelete ? 'Delete' : type === 'add' ? 'Submit' : type === 'edit' ? 'Save changes' : 'Save'}</button>
                    </div>
                </form>
            </section>
        </div>
    );
}