import React, { useEffect, useRef, useState } from 'react';
import { importLibrary } from '../lib/googleMaps';
import '../styles/MapView.css';

export default function MapView({
    gyms = [],
    results = [],
    selectedGym,
    onSelect
}) {
    const mapRef = useRef(null);
    const [map, setMap] = useState(null);

    useEffect(() => {
        let cancelled = false;

        async function loadMap() {
            const { Map } = await importLibrary('maps');

            if (cancelled) return;

            const newMap = new Map(mapRef.current, {
                center: {
                    lat: 41.5868,
                    lng: -93.6250
                },
                zoom: 12,
                mapId: 'DEMO_MAP_ID'
            });

            setMap(newMap);
        }

        loadMap().catch(console.error);

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        if (!map) return;

        const markers = [];
        let cancelled = false;

        async function loadMarkers() {
            const { AdvancedMarkerElement, PinElement } =
                await importLibrary('marker');

            const { LatLngBounds } =
                await importLibrary('core');

            if (cancelled) return;

            const bounds = new LatLngBounds();
            const locations = [...gyms, ...results];

            locations.forEach(gym => {
                if (!gym.location) return;

                const pin = new PinElement({
                    background: gym.place_id ? 'green' : 'red',
                    glyphColor: 'white'
                });

                const marker = new AdvancedMarkerElement({
                    map,
                    position: gym.location,
                    title: gym.name || gym.displayName
                });

                marker.append(pin);

                marker.addListener('click', () => {
                    onSelect(gym);
                });

                markers.push(marker);
                bounds.extend(gym.location);
            });

            if (results.length > 0 && !bounds.isEmpty()) {
                map.fitBounds(bounds);
            }
        }

        loadMarkers().catch(console.error);

        return () => {
            cancelled = true;

            markers.forEach(marker => {
                marker.map = null;
            });
        };
    }, [map, gyms, results, onSelect]);

    useEffect(() => {
        if (map && selectedGym?.location) {
            map.panTo(selectedGym.location);
            map.setZoom(16);
        }
    }, [map, selectedGym]);

    return (
        <div className="map-view" ref={mapRef}></div>
    );
}