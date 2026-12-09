import { describe, test, expect, beforeEach, vi } from 'vitest';
import { reset } from './fakes.js';

// Mock Supabase to prevent real database requests
vi.mock('../src/lib/supabase', () => import('./fakes.js'));

import {
    getSearchHistory,
    addSearchHistory,
    deleteSearchHistory,
    clearSearchHistory
} from '../src/services/history.js';

let fake;

// Reset mock data before each test
beforeEach(() => {
    fake = reset();
});

describe('Search History Unit Tests', () => {

    // UT-30: Retrieve search history
    test('UT-30: Returns search history and requests newest first', async () => {
        const history = [
            {
                id: 2,
                user_id: 'u7',
                search_query: 'Campus Gym',
                place_id: 'gym123',
                searched_at: '2026-02-10T12:00:00Z'
            },
            {
                id: 1,
                user_id: 'u7',
                search_query: 'Fitness Center',
                place_id: 'gym456',
                searched_at: '2026-02-09T12:00:00Z'
            }
        ];

        fake.result = {
            data: history,
            error: null
        };

        const result = await getSearchHistory();

        expect(result).toEqual(history);

        expect(fake.calls).toEqual([
            ['from', 'search_history'],
            ['select', '*'],
            ['order', 'searched_at', { ascending: false }]
        ]);
    });

    // UT-31: Empty search history
    test('UT-31: Returns an empty array when history is empty', async () => {
        fake.result = {
            data: [],
            error: null
        };

        const result = await getSearchHistory();

        expect(result).toEqual([]);
    });

    // UT-32: Search history retrieval failure
    test('UT-32: Throws an error when retrieving history fails', async () => {
        const error = new Error('Unable to retrieve search history');

        fake.result = {
            data: null,
            error
        };

        await expect(
            getSearchHistory()
        ).rejects.toBe(error);
    });

    // UT-33: Save search with a Google Place ID
    test('UT-33: Saves a search with the correct user and place ID', async () => {
        await addSearchHistory('Campus Gym', 'gym123');

        expect(fake.authCalls).toEqual([
            ['getUser']
        ]);

        expect(fake.calls).toEqual([
            ['from', 'search_history'],
            ['insert', {
                user_id: 'u7',
                search_query: 'Campus Gym',
                place_id: 'gym123'
            }]
        ]);
    });

    // UT-34: Save search without a Google Place ID
    test('UT-34: Defaults the place ID to null when omitted', async () => {
        await addSearchHistory('Gyms near me');

        expect(fake.calls).toEqual([
            ['from', 'search_history'],
            ['insert', {
                user_id: 'u7',
                search_query: 'Gyms near me',
                place_id: null
            }]
        ]);
    });

    // UT-35: Unauthorized search history insertion
    test('UT-35: Prevents signed-out users from saving searches', async () => {
        fake.authResult = {
            data: { user: null },
            error: null
        };

        await expect(
            addSearchHistory('Campus Gym')
        ).rejects.toThrow('Not signed in');

        expect(fake.calls).toHaveLength(0);
    });

    // UT-36: Delete an individual history entry
    test('UT-36: Deletes only the specified search history entry', async () => {
        await deleteSearchHistory(15);

        expect(fake.calls).toEqual([
            ['from', 'search_history'],
            ['delete'],
            ['eq', 'id', 15]
        ]);
    });

    // UT-37: Search history deletion failure
    test('UT-37: Throws an error when deleting a search fails', async () => {
        const error = new Error('Search history deletion failed');

        fake.result = {
            data: null,
            error
        };

        await expect(
            deleteSearchHistory(15)
        ).rejects.toBe(error);
    });

    // UT-38: Clear the current user's search history
    test('UT-38: Restricts history clearing to the current user', async () => {
        fake.authResult = {
            data: {
                user: { id: 'user42' }
            },
            error: null
        };

        await clearSearchHistory();

        expect(fake.authCalls).toEqual([
            ['getUser']
        ]);

        expect(fake.calls).toEqual([
            ['from', 'search_history'],
            ['delete'],
            ['eq', 'user_id', 'user42']
        ]);
    });

    // UT-39: Unauthorized history clearing
    test('UT-39: Prevents signed-out users from clearing history', async () => {
        fake.authResult = {
            data: { user: null },
            error: null
        };

        await expect(
            clearSearchHistory()
        ).rejects.toThrow('Not signed in');

        expect(fake.calls).toHaveLength(0);
    });

});
