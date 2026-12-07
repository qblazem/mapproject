// @vitest-environment jsdom

import React from 'react';
import { describe, test, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { button } from './ui.js';

import Sidebar from '../src/components/SideBar.jsx';

describe('Sidebar Component Unit Tests', () => {

    // UT-61: Display saved gyms
    test('UT-61: Displays saved gyms and their addresses', () => {
        render(<Sidebar onOpen={vi.fn()} />);

        expect(
            screen.getByRole('heading', {
                name: 'Saved gyms'
            })
        ).toBeVisible();

        expect(screen.getAllByRole('article')).toHaveLength(3);
        expect(screen.getByText('3')).toBeVisible();

        const gyms = [
            ['Gym 1', '123 Main Street'],
            ['Gym 2', '456 Oak Avenue'],
            ['Gym 3', '789 Center Street']
        ];

        const articles = screen.getAllByRole('article');

        gyms.forEach(([name, address], index) => {
            const gym = within(articles[index]);

            expect(gym.getByText(name)).toBeVisible();
            expect(gym.getByText(address)).toBeVisible();
        });
    });

    // UT-62: Verify gym ratings
    test('UT-62: Displays correct star ratings and rating buttons', () => {
        render(<Sidebar onOpen={vi.fn()} />);

        const articles = screen.getAllByRole('article');

        const ratings = [
            {
                label: '4 out of 5 stars',
                stars: '★★★★☆',
                action: 'Edit rating'
            },
            {
                label: '3 out of 5 stars',
                stars: '★★★☆☆',
                action: 'Edit rating'
            },
            {
                label: '0 out of 5 stars',
                stars: '☆☆☆☆☆',
                action: 'Add rating'
            }
        ];

        ratings.forEach((rating, index) => {
            const gym = within(articles[index]);

            expect(
                gym.getByLabelText(rating.label)
            ).toHaveTextContent(rating.stars);

            expect(
                gym.getByRole('button', {
                    name: rating.action
                })
            ).toBeVisible();
        });
    });

    // UT-63: Open filter dialog
    test('UT-63: Requests the filter dialog when Filter is clicked', async () => {
        const user = userEvent.setup();
        const onOpen = vi.fn();

        render(<Sidebar onOpen={onOpen} />);

        await user.click(button(/Filter/i));

        expect(onOpen).toHaveBeenCalledTimes(1);
        expect(onOpen).toHaveBeenCalledWith('filter');
    });

    // UT-64: Add and edit gym ratings
    test('UT-64: Requests the edit dialog for rated and unrated gyms', async () => {
        const user = userEvent.setup();
        const onOpen = vi.fn();

        render(<Sidebar onOpen={onOpen} />);

        const editButtons = screen.getAllByRole('button', {
            name: 'Edit rating'
        });

        expect(editButtons).toHaveLength(2);

        await user.click(editButtons[0]);

        expect(onOpen).toHaveBeenNthCalledWith(1, 'edit');

        await user.click(button('Add rating'));

        expect(onOpen).toHaveBeenNthCalledWith(2, 'edit');
        expect(onOpen).toHaveBeenCalledTimes(2);
    });

});
