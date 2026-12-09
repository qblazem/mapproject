// @vitest-environment jsdom

import React from 'react';
import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { button } from './ui.js';

import Toolbar from '../src/components/ToolBar.jsx';

describe('Toolbar Component Unit Tests', () => {

    // UT-65: Add gym button
    test('UT-65: Requests the Add Gym dialog when Add is clicked', async () => {
        const user = userEvent.setup();
        const onOpen = vi.fn();

        render(<Toolbar onOpen={onOpen} />);

        await user.click(button('Add'));

        expect(onOpen).toHaveBeenCalledTimes(1);
        expect(onOpen).toHaveBeenCalledWith('add');
    });

    // UT-66: Edit gym button
    test('UT-66: Requests the Edit Gym dialog when Edit is clicked', async () => {
        const user = userEvent.setup();
        const onOpen = vi.fn();

        render(<Toolbar onOpen={onOpen} />);

        await user.click(button('Edit'));

        expect(onOpen).toHaveBeenCalledTimes(1);
        expect(onOpen).toHaveBeenCalledWith('edit');
    });

    // UT-67: Delete gym button
    test('UT-67: Requests the Delete Gym dialog when Delete is clicked', async () => {
        const user = userEvent.setup();
        const onOpen = vi.fn();

        render(<Toolbar onOpen={onOpen} />);

        await user.click(button('Delete'));

        expect(onOpen).toHaveBeenCalledTimes(1);
        expect(onOpen).toHaveBeenCalledWith('delete');
    });

    // UT-68: Search input interaction
    test('UT-68: Accepts and clears location search text', async () => {
        const user = userEvent.setup();
        const onOpen = vi.fn();

        render(<Toolbar onOpen={onOpen} />);

        const searchInput = screen.getByRole('searchbox', {
            name: 'Search locations'
        });

        expect(searchInput).toBeVisible();

        expect(searchInput).toHaveAttribute(
            'placeholder',
            'Search gyms...'
        );

        expect(button('Search')).toBeVisible();

        await user.type(searchInput, 'Campus Gym');

        expect(searchInput).toHaveValue('Campus Gym');

        await user.clear(searchInput);

        expect(searchInput).toHaveValue('');

        // Searching should not open a gym dialog
        expect(onOpen).not.toHaveBeenCalled();
    });

});
