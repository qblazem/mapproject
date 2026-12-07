// Mock Supabase and Google Maps for unit testing

export const supabase = {};
export let importLibrary;

// Reset mock data before each test
export function reset() {
    const fake = {
        calls: [],
        authCalls: [],
        maps: [],

        authResult: {
            data: {
                user: { id: 'u7' }
            },
            error: null
        },

        result: {
            data: [],
            error: null
        },

        places: []
    };

    // Mock Supabase authentication
    supabase.auth = {};

    for (const method of [
        'signInWithPassword',
        'signUp',
        'signOut',
        'getUser'
    ]) {
        supabase.auth[method] = async (...args) => {
            fake.authCalls.push([method, ...args]);
            return fake.authResult;
        };
    }

    // Mock Supabase database operations
    supabase.from = table => {
        fake.calls.push(['from', table]);

        const query = {
            then(resolve, reject) {
                return Promise.resolve(fake.result)
                    .then(resolve, reject);
            }
        };

        for (const method of [
            'select',
            'order',
            'insert',
            'update',
            'delete',
            'eq',
            'single'
        ]) {
            query[method] = (...args) => {
                fake.calls.push([method, ...args]);
                return query;
            };
        }

        return query;
    };

    // Mock Google Maps Places API
    class Place {
        constructor(options) {
            fake.maps.push(['new', options]);
            fake.instance = this;
        }

        static async searchByText(options) {
            fake.maps.push(['search', options]);

            if (fake.searchError) {
                throw fake.searchError;
            }

            return { places: fake.places };
        }

        async fetchFields(options) {
            fake.maps.push(['fetch', options]);

            if (fake.fetchError) {
                throw fake.fetchError;
            }

            await Promise.resolve();

            this.displayName = 'Campus Gym';
        }
    }

    // Mock Google Maps library loading
    importLibrary = async name => {
        fake.maps.push(['load', name]);

        if (fake.loadError) {
            throw fake.loadError;
        }

        return { Place };
    };

    return fake;
}
