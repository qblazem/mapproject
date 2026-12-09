import { describe, test, expect, beforeEach, vi } from 'vitest';
import { reset } from './fakes.js';

// Mock Supabase to prevent real database operations
vi.mock('../src/lib/supabase', () => import('./fakes.js'));

import {
    getSavedLocations,
    saveLocation,
    deleteLocation,
    updateLocation,
    getAmenities,
    addAmenity,
    deleteAmenity
} from '../src/services/locations.js';

let fake;

// Reset mock data before each test
beforeEach(() => {
    fake = reset();
});

describe('Saved Locations Unit Tests', () => {

    // UT-10: Retrieve saved locations
    test('UT-10: Returns saved locations with amenities', async () => {
        const locations = [
            {
                id: 1,
                place_id: 'gym123',
                custom_name: 'Campus Gym',
                rating: 5,
                location_amenities: [
                    { amenity: 'Pool' }
                ]
            }
        ];

        fake.result = {
            data: locations,
            error: null
        };

        const result = await getSavedLocations();

        expect(result).toEqual(locations);

        expect(fake.calls).toEqual([
            ['from', 'saved_locations'],
            ['select', '*, location_amenities(amenity)'],
            ['order', 'created_at', { ascending: false }]
        ]);
    });

    // UT-11: Empty saved locations
    test('UT-11: Returns an empty array when no gyms are saved', async () => {
        fake.result = {
            data: [],
            error: null
        };

        const result = await getSavedLocations();

        expect(result).toEqual([]);
    });

    // UT-12: Location retrieval failure
    test('UT-12: Throws an error when retrieving locations fails', async () => {
        const error = new Error('Failed to retrieve locations');

        fake.result = {
            data: null,
            error
        };

        await expect(getSavedLocations()).rejects.toBe(error);
    });

    // UT-13: Save a new location
    test('UT-13: Saves a gym with the correct user and information', async () => {
        const location = {
            id: 1,
            user_id: 'u7',
            place_id: 'gym123',
            custom_name: 'Campus Gym',
            rating: 5
        };

        fake.result = {
            data: location,
            error: null
        };

        const result = await saveLocation(
            'gym123',
            'Campus Gym',
            5
        );

        expect(result).toEqual(location);

        expect(fake.authCalls).toEqual([
            ['getUser']
        ]);

        expect(fake.calls).toEqual([
            ['from', 'saved_locations'],
            ['insert', {
                user_id: 'u7',
                place_id: 'gym123',
                custom_name: 'Campus Gym',
                rating: 5
            }],
            ['select'],
            ['single']
        ]);
    });

    // UT-14: Save without optional fields
    test('UT-14: Defaults missing gym name and rating to null', async () => {
        await saveLocation('gym456');

        expect(fake.calls[1]).toEqual([
            'insert',
            {
                user_id: 'u7',
                place_id: 'gym456',
                custom_name: null,
                rating: null
            }
        ]);
    });

    // UT-15: Unauthorized save attempt
    test('UT-15: Prevents saving when no user is signed in', async () => {
        fake.authResult = {
            data: { user: null },
            error: null
        };

        await expect(
            saveLocation('gym123')
        ).rejects.toThrow('Not signed in');

        expect(fake.calls).toHaveLength(0);
    });

    // UT-16: Database insertion failure
    test('UT-16: Throws an error when saving a location fails', async () => {
        const error = new Error('Database insertion failed');

        fake.result = {
            data: null,
            error
        };

        await expect(
            saveLocation('gym123', 'Campus Gym', 5)
        ).rejects.toBe(error);
    });

    // UT-17: Delete a saved location
    test('UT-17: Deletes the location matching the provided ID', async () => {
        fake.result = {
            data: { id: 15 },
            error: null
        };

        await deleteLocation(15);

        expect(fake.calls).toEqual([
            ['from', 'saved_locations'],
            ['delete'],
            ['eq', 'id', 15],
            ['select', 'id'],
            ['single']
        ]);
    });

    // UT-18: Delete failure
    test('UT-18: Throws an error when deleting a location fails', async () => {
        const error = new Error('Location deletion failed');

        fake.result = {
            data: null,
            error
        };

        await expect(
            deleteLocation(15)
        ).rejects.toBe(error);
    });

    // UT-19: Update gym information
    test('UT-19: Updates the correct gym name and rating', async () => {
        const updatedLocation = {
            id: 10,
            custom_name: 'Updated Gym',
            rating: 4
        };

        fake.result = {
            data: updatedLocation,
            error: null
        };

        const result = await updateLocation(
            10,
            'Updated Gym',
            4
        );

        expect(result).toEqual(updatedLocation);

        expect(fake.calls).toEqual([
            ['from', 'saved_locations'],
            ['update', {
                custom_name: 'Updated Gym',
                rating: 4
            }],
            ['eq', 'id', 10],
            ['select'],
            ['single']
        ]);
    });

    // UT-20: Update failure
    test('UT-20: Throws an error when updating a gym fails', async () => {
        const error = new Error('Update failed');

        fake.result = {
            data: null,
            error
        };

        await expect(
            updateLocation(10, 'Updated Gym', 4)
        ).rejects.toBe(error);
    });

    // UT-21: Remove optional values
    test('UT-21: Allows clearing a gym name and rating', async () => {
        await updateLocation(10, null, null);

        expect(fake.calls[1]).toEqual([
            'update',
            {
                custom_name: null,
                rating: null
            }
        ]);
    });

    // UT-22: Retrieve gym amenities
    test('UT-22: Returns amenities for the specified gym', async () => {
        const amenities = [
            { amenity: 'Pool' },
            { amenity: '24/7 access' }
        ];

        fake.result = {
            data: amenities,
            error: null
        };

        const result = await getAmenities(12);

        expect(result).toEqual(amenities);

        expect(fake.calls).toEqual([
            ['from', 'location_amenities'],
            ['select', 'amenity'],
            ['eq', 'location_id', 12]
        ]);
    });

    // UT-23: Empty amenities
    test('UT-23: Returns an empty array for a gym without amenities', async () => {
        fake.result = {
            data: [],
            error: null
        };

        const result = await getAmenities(12);

        expect(result).toEqual([]);
    });

    // UT-24: Amenity retrieval failure
    test('UT-24: Throws an error when retrieving amenities fails', async () => {
        const error = new Error('Unable to retrieve amenities');

        fake.result = {
            data: null,
            error
        };

        await expect(
            getAmenities(12)
        ).rejects.toBe(error);
    });

    // UT-25: Add a gym amenity
    test('UT-25: Adds an amenity to the correct gym', async () => {
        await addAmenity(12, 'Pool');

        expect(fake.calls).toEqual([
            ['from', 'location_amenities'],
            ['insert', {
                location_id: 12,
                amenity: 'Pool'
            }]
        ]);
    });

    // UT-26: Amenity insertion failure
    test('UT-26: Throws an error when adding an amenity fails', async () => {
        const error = new Error('Unable to add amenity');

        fake.result = {
            data: null,
            error
        };

        await expect(
            addAmenity(12, 'Pool')
        ).rejects.toBe(error);
    });

    // UT-27: Delete a specific amenity
    test('UT-27: Deletes only the matching gym amenity', async () => {
        await deleteAmenity(12, 'Pool');

        expect(fake.calls).toEqual([
            ['from', 'location_amenities'],
            ['delete'],
            ['eq', 'location_id', 12],
            ['eq', 'amenity', 'Pool']
        ]);
    });

    // UT-28: Amenity deletion failure
    test('UT-28: Throws an error when deleting an amenity fails', async () => {
        const error = new Error('Unable to delete amenity');

        fake.result = {
            data: null,
            error
        };

        await expect(
            deleteAmenity(12, 'Pool')
        ).rejects.toBe(error);
    });

    // UT-29: Authentication service failure
    test('UT-29: Prevents saving when authentication fails', async () => {
        const error = new Error('Authentication failed');

        fake.authResult = {
            data: null,
            error
        };

        await expect(
            saveLocation('gym123')
        ).rejects.toBe(error);

        expect(fake.calls).toHaveLength(0);
    });

});
