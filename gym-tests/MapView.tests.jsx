// @vitest-environment jsdom

import React from 'react';
import {
    describe,
    test,
    expect,
    vi,
    beforeEach,
    afterEach
} from 'vitest';

import {
    render,
    waitFor
} from '@testing-library/react';

import './ui.js';

import MapView from '../src/components/MapView.jsx';
import { importLibrary } from '../src/lib/googleMaps';

// Mock Google Maps to prevent real API requests
vi.mock('../src/lib/googleMaps', () => ({
    importLibrary: vi.fn()
}));

let MockMap;

// Create a fresh mock map before every test
beforeEach(() => {
    vi.clearAllMocks();

    MockMap = vi.fn(function () {});

    importLibrary.mockResolvedValue({
        Map: MockMap
    });
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe('MapView Component Unit Tests', () => {

    // UT-57: Load the Google Maps library
    test('UT-57: Loads the Google Maps library', async () => {
        render(<MapView />);

        await waitFor(() => {
            expect(importLibrary).toHaveBeenCalledWith('maps');
        });

        expect(importLibrary).toHaveBeenCalledTimes(1);
    });

    // UT-58: Initialize map with correct configuration
    test('UT-58: Initializes the map with correct default settings', async () => {
        const { container } = render(<MapView />);

        const mapContainer = container.querySelector('.map-view');

        expect(mapContainer).toBeInTheDocument();

        await waitFor(() => {
            expect(MockMap).toHaveBeenCalledTimes(1);
        });

        expect(MockMap).toHaveBeenCalledWith(
            mapContainer,
            {
                center: {
                    lat: 41.5868,
                    lng: -93.6250
                },
                zoom: 12,
                mapId: 'DEMO_MAP_ID'
            }
        );
    });

    // UT-59: Prevent unnecessary map reinitialization
    test('UT-59: Does not reload the map during a rerender', async () => {
        const { rerender } = render(<MapView />);

        await waitFor(() => {
            expect(MockMap).toHaveBeenCalledTimes(1);
        });

        rerender(<MapView />);

        expect(importLibrary).toHaveBeenCalledTimes(1);
        expect(MockMap).toHaveBeenCalledTimes(1);
    });

    // UT-60: Handle Google Maps loading errors
    test('UT-60: Logs an error when Google Maps fails to load', async () => {
        const error = new Error('Google Maps failed to load');

        const consoleSpy = vi.spyOn(console, 'error')
            .mockImplementation(() => {});

        importLibrary.mockRejectedValue(error);

        render(<MapView />);

        await waitFor(() => {
            expect(consoleSpy).toHaveBeenCalledWith(error);
        });

        expect(MockMap).not.toHaveBeenCalled();
    });

});
