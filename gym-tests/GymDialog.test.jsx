// @vitest-environment jsdom

import React from 'react';
import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { button, dialog } from './ui.js';

import GymDialog from '../src/components/GymDialog.jsx';

describe('Gym Dialog Unit Tests', () => {

    // UT-48: Display the Add Gym dialog
    test('UT-48: Displays the Add Gym dialog and input fields', () => {
        render(
            <GymDialog type="add" onClose={vi.fn()} />
        );

        expect(dialog('Add gym')).toBeVisible();

        expect(
            screen.getByLabelText('Name')
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText('Address')
        ).toBeInTheDocument();

        expect(
            screen.getByRole('combobox', {
                name: 'Amenities'
            })
        ).toBeInTheDocument();

        expect(button('Submit')).toBeVisible();
        expect(button('Cancel')).toBeVisible();
    });

    // UT-49: Display the Edit Gym dialog
    test('UT-49: Displays the Edit Gym dialog', () => {
        render(
            <GymDialog type="edit" onClose={vi.fn()} />
        );

        expect(dialog('Edit gym')).toBeVisible();

        expect(
            screen.getByLabelText('Name')
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText('Address')
        ).toBeInTheDocument();

        expect(button('Save changes')).toBeVisible();
        expect(button('Cancel')).toBeVisible();
    });

    // UT-50: Display deletion confirmation
    test('UT-50: Displays the Delete Gym confirmation', () => {
        render(
            <GymDialog type="delete" onClose={vi.fn()} />
        );

        expect(dialog('Delete gym')).toBeVisible();

        expect(
            screen.getByText(
                'Are you sure you want to delete this gym?'
            )
        ).toBeInTheDocument();

        expect(button('Delete')).toBeVisible();
        expect(button('Cancel')).toBeVisible();

        // Delete dialog should not contain text inputs
        expect(
            screen.queryByRole('textbox')
        ).not.toBeInTheDocument();
    });

    // UT-51: Display filter options
    test('UT-51: Displays rating and amenity filters', () => {
        render(
            <GymDialog type="filter" onClose={vi.fn()} />
        );

        expect(dialog('Filter')).toBeVisible();

        // Verify rating options
        expect(
            screen.getByLabelText('Five stars')
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText('Four stars & up')
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText('Three stars & up')
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText('Any rating')
        ).toBeInTheDocument();

        // Verify amenity options
        expect(
            screen.getByLabelText('24/7 access')
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText('Pool')
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText('Group classes')
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText('Others')
        ).toBeInTheDocument();

        expect(button('Clear')).toBeVisible();
        expect(button('Save')).toBeVisible();
    });

    // UT-52: Enter gym information
    test('UT-52: Accepts gym name, address, and amenity selection', async () => {
        const user = userEvent.setup();

        render(
            <GymDialog type="add" onClose={vi.fn()} />
        );

        const nameInput = screen.getByLabelText('Name');
        const addressInput = screen.getByLabelText('Address');
        const amenities = screen.getByRole('combobox');

        await user.type(nameInput, 'Campus Gym');

        await user.type(
            addressInput,
            '123 Main Street'
        );

        await user.selectOptions(amenities, 'Pool');

        expect(nameInput).toHaveValue('Campus Gym');

        expect(addressInput).toHaveValue(
            '123 Main Street'
        );

        expect(amenities).toHaveValue('Pool');
    });

    // UT-53: Star rating selection
    test('UT-53: Allows only one star rating to be selected', async () => {
        const user = userEvent.setup();

        render(
            <GymDialog type="add" onClose={vi.fn()} />
        );

        const threeStars = screen.getByLabelText('3★');
        const fiveStars = screen.getByLabelText('5★');

        await user.click(threeStars);

        expect(threeStars).toBeChecked();
        expect(fiveStars).not.toBeChecked();

        await user.click(fiveStars);

        expect(fiveStars).toBeChecked();
        expect(threeStars).not.toBeChecked();
    });

    // UT-54: Clear selected filters
    test('UT-54: Clears rating and amenity filters without closing', async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();

        render(
            <GymDialog type="filter" onClose={onClose} />
        );

        const rating = screen.getByLabelText('Five stars');
        const pool = screen.getByLabelText('Pool');
        const classes = screen.getByLabelText('Group classes');

        await user.click(rating);
        await user.click(pool);
        await user.click(classes);

        // Verify multiple amenities can be selected
        expect(rating).toBeChecked();
        expect(pool).toBeChecked();
        expect(classes).toBeChecked();

        await user.click(button('Clear'));

        // Verify all selections are reset
        expect(rating).not.toBeChecked();
        expect(pool).not.toBeChecked();
        expect(classes).not.toBeChecked();

        expect(onClose).not.toHaveBeenCalled();
    });

    // UT-55: Cancel dialog
    test('UT-55: Calls onClose when Cancel is clicked', async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();

        render(
            <GymDialog type="add" onClose={onClose} />
        );

        await user.click(button('Cancel'));

        expect(onClose).toHaveBeenCalledTimes(1);
    });

    // UT-56: Submit dialog
    test('UT-56: Calls onClose when the form is submitted', async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();

        render(
            <GymDialog type="add" onClose={onClose} />
        );

        await user.type(
            screen.getByLabelText('Name'),
            'Campus Gym'
        );

        await user.type(
            screen.getByLabelText('Address'),
            '123 Main Street'
        );

        await user.selectOptions(
            screen.getByRole('combobox'),
            'Pool'
        );

        await user.click(
            screen.getByLabelText('5★')
        );

        // Ensure entering information does not close the dialog
        expect(onClose).not.toHaveBeenCalled();

        await user.click(button('Submit'));

        expect(onClose).toHaveBeenCalledTimes(1);
    });

});
