import React, { useEffect, useRef } from 'react';
import { importLibrary } from '../lib/googleMaps';
import '../styles/MapView.css';

export default function MapView() {
    const mapRef = useRef(null);

    useEffect(() => {
        async function loadMap() {
            const { Map } = await importLibrary('maps');

            new Map(mapRef.current, {
                center: {
                    lat: 41.5868,
                    lng: -93.6250
                },
                zoom: 12,
                mapId: 'DEMO_MAP_ID'
            });
        }

        loadMap().catch(console.error);
    }, []);

    return (
        <div className="map-view" ref={mapRef}></div>
    );
}