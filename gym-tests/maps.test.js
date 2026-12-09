import { describe, test, expect, beforeEach, vi } from 'vitest';
import { reset } from './fakes.js';

// Mock Google Maps to prevent real API requests
vi.mock('../src/lib/googleMaps', () => import('./fakes.js'));

import {
    searchLocation,
    getPlaceDetails
} from '../src/services/maps.js';

let fake;

// Reset mock data before every test
beforeEach(() => {
    fake = reset();
});

describe('Google Maps Unit Tests', () => {

    // UT-40: Verify search request parameters
    test('UT-40: Searches using the correct query and requested fields', async () => {
        await searchLocation('Campus Gym');

        expect(fake.maps).toEqual([
            ['load', 'places'],
            ['search', {
                textQuery: 'Campus Gym',
                fields: [
                    'id',
                    'displayName',
                    'formattedAddress',
                    'location'
                ]
            }]
        ]);
    });

    // UT-41: Return multiple matching locations
    test('UT-41: Returns multiple matching gym locations', async () => {
        const places = [
            {
                id: 'gym123',
                displayName: 'Campus Gym',
                formattedAddress: '123 Main Street',
                location: {
                    lat: 41.5868,
                    lng: -93.6250
                }
            },
            {
                id: 'gym456',
                displayName: 'Downtown Fitness',
                formattedAddress: '456 Oak Avenue',
                location: {
                    lat: 41.5900,
                    lng: -93.6300
                }
            }
        ];

        fake.places = places;

        const result = await searchLocation('Gyms near me');

        expect(result).toEqual(places);
        expect(result).toHaveLength(2);
        expect(result[0].displayName).toBe('Campus Gym');
        expect(result[1].displayName).toBe('Downtown Fitness');
    });

    // UT-42: Search with no matching results
    test('UT-42: Returns an empty array when no locations match', async () => {
        fake.places = [];

        const result = await searchLocation('Nonexistent Gym');

        expect(result).toEqual([]);
        expect(result).toHaveLength(0);
    });

    // UT-43: Google Maps library loading failure
    test('UT-43: Throws an error when Google Maps fails to load', async () => {
        const error = new Error('Google Maps library failed to load');

        fake.loadError = error;

        await expect(
            searchLocation('Campus Gym')
        ).rejects.toBe(error);

        // Verify no search occurs after loading fails
        expect(fake.maps).toEqual([
            ['load', 'places']
        ]);
    });

    // UT-44: Google Places search failure
    test('UT-44: Throws an error when the Places search fails', async () => {
        const error = new Error('Google Places search failed');

        fake.searchError = error;

        await expect(
            searchLocation('Campus Gym')
        ).rejects.toBe(error);
    });

    // UT-45: Verify place details request
    test('UT-45: Requests details using the correct Place ID and fields', async () => {
        await getPlaceDetails('gym123');

        expect(fake.maps).toEqual([
            ['load', 'places'],
            ['new', {
                id: 'gym123'
            }],
            ['fetch', {
                fields: [
                    'displayName',
                    'formattedAddress',
                    'location'
                ]
            }]
        ]);
    });

    // UT-46: Successfully retrieve place details
    test('UT-46: Returns the populated Google Place object', async () => {
        const result = await getPlaceDetails('gym123');

        expect(result).toBeDefined();
        expect(result).toBe(fake.instance);
        expect(result.displayName).toBe('Campus Gym');
    });

    // UT-47: Place details retrieval failure
    test('UT-47: Throws an error when retrieving place details fails', async () => {
        const error = new Error('Unable to retrieve place details');

        fake.fetchError = error;

        await expect(
            getPlaceDetails('gym123')
        ).rejects.toBe(error);
    });

});
