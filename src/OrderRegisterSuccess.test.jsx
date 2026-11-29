import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './routes.jsx';

function renderAt(path) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />);
}

describe('strona sukcesu rejestracji', () => {
  it('pokazuje identyfikator rejestracji', () => {
    renderAt('/order-register-success/r1');
    expect(screen.getByText('Rejestracja do zamówienia zakończyła się powodzeniem')).toBeInTheDocument();
    expect(screen.getByText('r1', { selector: 'b' })).toBeInTheDocument();
  });
});
