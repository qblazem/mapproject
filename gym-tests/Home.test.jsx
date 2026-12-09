// @vitest-environment jsdom

import React from 'react';
import { describe, test, expect, vi } from 'vitest';
import {
    render,
    screen,
    within
} from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { button, dialog } from './ui.js';

// Mock the map to avoid loading Google Maps
// during Home page integration tests
vi.mock('../src/components/MapView.jsx', () => ({
    default: () => (
        <div data-testid="mock-map">
            Mock Google Map
        </div>
    )
}));

import Home from '../src/pages/Home.jsx';

describe('Home Page Integration Tests', () => {

    // IT-01: Verify the main application layout
    test('IT-01: Renders the toolbar, sidebar, and map', () => {
        render(<Home />);

        expect(
            screen.getByRole('main')
        ).toBeInTheDocument();

        expect(button('Add')).toBeVisible();
        expect(button('Edit')).toBeVisible();
        expect(button('Delete')).toBeVisible();

        expect(
            screen.getByRole('searchbox', {
                name: 'Search locations'
            })
        ).toBeVisible();

        expect(
            screen.getByRole('complementary')
        ).toBeVisible();

        expect(
            screen.getByText('Saved gyms')
        ).toBeVisible();

        expect(
            screen.getByTestId('mock-map')
        ).toBeVisible();

        // No dialog should initially be open
        expect(
            screen.queryByRole('dialog')
        ).not.toBeInTheDocument();
    });

    // IT-02: Toggle sidebar visibility
    test('IT-02: Hides and restores the sidebar', async () => {
        const user = userEvent.setup();

        render(<Home />);

        const hideButton = button('Hide sidebar');

        expect(hideButton).toHaveAttribute(
            'aria-expanded',
            'true'
        );

        await user.click(hideButton);

        expect(
            screen.queryByRole('complementary')
        ).not.toBeInTheDocument();

        const showButton = button('Show sidebar');

        expect(showButton).toHaveAttribute(
            'aria-expanded',
            'false'
        );

        // The map should remain visible
        expect(
            screen.getByTestId('mock-map')
        ).toBeVisible();

        await user.click(showButton);

        expect(
            screen.getByRole('complementary')
        ).toBeVisible();

        expect(button('Hide sidebar')).toHaveAttribute(
            'aria-expanded',
            'true'
        );

        expect(
            screen.getAllByRole('article')
        ).toHaveLength(3);
    });

    // IT-03: Add gym dialog interaction
    test('IT-03: Opens the Add Gym dialog and closes it with Cancel', async () => {
        const user = userEvent.setup();

        render(<Home />);

        await user.click(button('Add'));

        expect(dialog('Add gym')).toBeVisible();

        const nameInput = screen.getByLabelText('Name');

        await user.type(nameInput, 'Campus Gym');

        expect(nameInput).toHaveValue('Campus Gym');

        await user.click(button('Cancel'));

        expect(
            screen.queryByRole('dialog')
        ).not.toBeInTheDocument();

        expect(button('Add')).toBeVisible();
    });

    // IT-04: Edit and delete dialog interactions
    test('IT-04: Opens the correct Edit and Delete dialogs', async () => {
        const user = userEvent.setup();

        render(<Home />);

        // Open Edit Gym dialog
        await user.click(button('Edit'));

        expect(dialog('Edit gym')).toBeVisible();
        expect(button('Save changes')).toBeVisible();

        await user.click(button('Cancel'));

        expect(
            screen.queryByRole('dialog')
        ).not.toBeInTheDocument();

        // Open Delete Gym dialog
        await user.click(button('Delete'));

        const deleteDialog = dialog('Delete gym');

        expect(deleteDialog).toBeVisible();

        expect(deleteDialog).toHaveTextContent(
            'Are you sure you want to delete this gym?'
        );

        // Select the Delete button inside the dialog
        const confirmDelete = within(deleteDialog)
            .getByRole('button', { name: 'Delete' });

        await user.click(confirmDelete);

        expect(
            screen.queryByRole('dialog')
        ).not.toBeInTheDocument();
    });

    // IT-05: Filter dialog interactions
    test('IT-05: Opens, resets, and closes gym filters', async () => {
        const user = userEvent.setup();

        render(<Home />);

        await user.click(button(/Filter/i));

        const filterDialog = dialog('Filter');

        expect(filterDialog).toBeVisible();

        const rating = screen.getByLabelText('Five stars');
        const pool = screen.getByLabelText('Pool');

        await user.click(rating);
        await user.click(pool);

        expect(rating).toBeChecked();
        expect(pool).toBeChecked();

        await user.click(button('Clear'));

        expect(rating).not.toBeChecked();
        expect(pool).not.toBeChecked();

        // Clearing filters should keep the dialog open
        expect(filterDialog).toBeVisible();

        await user.click(button('Save'));

        expect(
            screen.queryByRole('dialog')
        ).not.toBeInTheDocument();
    });

});
