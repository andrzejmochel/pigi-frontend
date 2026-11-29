import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './routes.jsx';

const instrukcja = 'Użyj linku z wiadomości e-mail, aby zarejestrować się do zamówienia.';

function renderAt(path) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />);
}

describe('strona domowa', () => {
  it('/ pokazuje instrukcję', () => {
    renderAt('/');
    expect(screen.getByText(instrukcja)).toBeInTheDocument();
    expect(screen.getByText('Pigi')).toBeInTheDocument();
  });

  it('nieznana ścieżka pokazuje instrukcję', () => {
    renderAt('/cokolwiek/abc');
    expect(screen.getByText(instrukcja)).toBeInTheDocument();
    expect(screen.getByText('Pigi')).toBeInTheDocument();
  });
});
