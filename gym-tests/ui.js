import { afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { cleanup, screen } from '@testing-library/react';

// Remove rendered components after each test
afterEach(cleanup);

// Find a button by its accessible name
export const button = name =>
    screen.getByRole('button', { name });

// Find a dialog by its accessible name
export const dialog = name =>
    screen.getByRole('dialog', { name });
