# pigi-frontend

Aplikacja dla klientów (Vite + React 19 + react-router 8). Wymaga Node 24 (`nvm use`).

- `npm ci` – instalacja zależności
- `npm run dev` – serwer deweloperski Vite
- `npm test` – testy (Vitest)
- `npm run lint` – ESLint
- `npm run build` + `npm start` – build produkcyjny serwowany przez Express (`server.js`)

Adres backendu: `REACT_APP_API_URL` (wkompilowany przy buildzie). Szczegóły: `CLAUDE.md`.
