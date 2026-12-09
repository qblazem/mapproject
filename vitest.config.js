import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        include: ['gym-tests/**/*.test.{js,jsx}'],

        restoreMocks: true,

        coverage: {
            provider: 'v8',

            include: [
                'src/services/*.js',
                'src/components/*.jsx',
                'src/pages/Home.jsx'
            ],

            reporter: ['text', 'html'],

            reportsDirectory: 'coverage-gym'
        }
    }
});
