import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './routes.jsx';

function renderAt(path) {
  const { container } = render(
    <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />,
  );
  return container;
}

describe('strona sukcesu rejestracji', () => {
  it('pokazuje identyfikator rejestracji', () => {
    renderAt('/order-register-success/r1');
    expect(screen.getByRole('heading', { name: 'Rejestracja zakończona' })).toBeInTheDocument();
    expect(screen.getByText('r1', { selector: 'b' })).toBeInTheDocument();
    expect(screen.getByText('1 · Rejestracja ✓')).toBeInTheDocument();
    expect(screen.getByText('2 · Formularz Google')).toBeInTheDocument();
  });

  it('motyw z parametru', () => {
    const c = renderAt('/order-register-success/r1?theme=christmas');
    expect(c.querySelector('.page')).toHaveAttribute('data-theme', 'christmas');
  });

  it('nieznany parametr motywu → default', () => {
    const c = renderAt(`/order-register-success/r1?theme=${encodeURIComponent('"><script>')}`);
    expect(c.querySelector('.page')).toHaveAttribute('data-theme', 'default');
  });
});
