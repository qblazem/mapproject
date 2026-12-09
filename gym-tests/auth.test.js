import { describe, test, expect, beforeEach, vi } from 'vitest';
import { reset } from './fakes.js';

// Mock Supabase to prevent real authentication requests
vi.mock('../src/lib/supabase', () => import('./fakes.js'));

import {
    signIn,
    signUp,
    signOut,
    getUser
} from '../src/services/auth.js';

let fake;

// Reset mock data before every test
beforeEach(() => {
    fake = reset();
});

describe('Authentication Unit Tests', () => {

    // UT-01: Successful user sign-in
    test('UT-01: Successfully signs in with valid credentials', async () => {
        const email = 'student@example.com';
        const password = 'testPassword123';

        fake.authResult = {
            data: {
                user: { id: 'u7', email },
                session: { access_token: 'fake-token' }
            },
            error: null
        };

        const result = await signIn(email, password);

        expect(result).toEqual(fake.authResult.data);

        expect(fake.authCalls).toEqual([
            ['signInWithPassword', { email, password }]
        ]);
    });

    // UT-02: Successful user registration
    test('UT-02: Successfully registers a new user', async () => {
        const email = 'newuser@example.com';
        const password = 'newPassword123';

        fake.authResult = {
            data: {
                user: { id: 'u8', email },
                session: null
            },
            error: null
        };

        const result = await signUp(email, password);

        expect(result).toEqual(fake.authResult.data);

        expect(fake.authCalls).toEqual([
            ['signUp', { email, password }]
        ]);
    });

    // UT-03: Invalid login credentials
    test('UT-03: Throws an error for invalid credentials', async () => {
        const error = new Error('Invalid login credentials');

        fake.authResult = {
            data: null,
            error: error
        };

        await expect(
            signIn('wrong@example.com', 'wrongPassword')
        ).rejects.toBe(error);
    });

    // UT-04: Registration failure
    test('UT-04: Throws an error when registration fails', async () => {
        const error = new Error('User already registered');

        fake.authResult = {
            data: null,
            error: error
        };

        await expect(
            signUp('existing@example.com', 'testPassword123')
        ).rejects.toBe(error);
    });

    // UT-05: Sign-out failure
    test('UT-05: Throws an error when sign-out fails', async () => {
        const error = new Error('Sign-out failed');

        fake.authResult = {
            error: error
        };

        await expect(signOut()).rejects.toBe(error);
    });

    // UT-06: Authentication service failure
    test('UT-06: Throws an error when retrieving user fails', async () => {
        const error = new Error('Authentication service unavailable');

        fake.authResult = {
            data: null,
            error: error
        };

        await expect(getUser()).rejects.toBe(error);
    });

    // UT-07: Successful sign-out
    test('UT-07: Successfully signs out the current user', async () => {
        fake.authResult = {
            error: null
        };

        const result = await signOut();

        expect(result).toBeUndefined();

        expect(fake.authCalls).toEqual([
            ['signOut']
        ]);
    });

    // UT-08: Retrieve authenticated user
    test('UT-08: Returns the currently authenticated user', async () => {
        const user = {
            id: 'u7',
            email: 'student@example.com'
        };

        fake.authResult = {
            data: { user },
            error: null
        };

        const result = await getUser();

        expect(result).toEqual(user);

        expect(fake.authCalls).toEqual([
            ['getUser']
        ]);
    });

    // UT-09: No authenticated user
    test('UT-09: Throws an error when no user is signed in', async () => {
        fake.authResult = {
            data: { user: null },
            error: null
        };

        await expect(getUser()).rejects.toThrow('Not signed in');
    });

});
