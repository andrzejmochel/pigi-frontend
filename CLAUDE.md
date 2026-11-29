# pigi-frontend

Aplikacja dla klientów: rejestracja do zamówienia z linku z e-maila. Vite 8, React 19, react-router 8 (data router), Node 24.x (`.nvmrc`, `engines`).
Zależności zablokowane w `package-lock.json` – instaluj przez `npm ci`, zmiany wersji tylko świadomie (`npm install <pakiet>`).
Lokalnie: `nvm use` (Node 24). Runtime: tylko `react`, `react-dom`, `react-router`, `express`, `bootstrap`, `html-react-parser`.

## Komendy
- Dev: `npm run dev` (Vite; adres backendu: `REACT_APP_API_URL=<url> npm run dev`)
- Build: `npm run build` (wynik w `build/`); produkcyjnie / Heroku: build + `npm start` (Express, `server.js` serwuje `build/`)
- Testy: `npm test` (Vitest + Testing Library, jsdom; testy obok komponentów `*.test.jsx`)
- Lint: `npm run lint` (ESLint, flat config `eslint.config.js`)

## Struktura
- `src/routes.jsx`: tablica tras (data router): `/order-register/:id`, `/order-register-success/:id`, `/` i `*` (`Home.jsx`) w `Layout.jsx`
- `src/OrderRegister.jsx`: formularz rejestracji (`loader` pobiera zamówienie, `action` wysyła rejestrację, `errorElement`, `hydrateFallbackElement` z komunikatem ładowania)
- `src/OrderRegisterSuccess.jsx`: strona sukcesu
- `src/api.js`: jedyne miejsce z wywołaniami HTTP (fetch) i `ApiError`
- `src/main.jsx`, `src/App.css`, `src/test/setup.js`: wejście, style, setup testów

## Konwencje
- Dane przez loadery i akcje react-routera; wywołania HTTP wyłącznie w `src/api.js`, nie w komponentach.
- Adres backendu: `REACT_APP_API_URL`, czytany tylko w `src/api.js` jako `import.meta.env.REACT_APP_API_URL`
  (prefiks dopuszcza `envPrefix` w `vite.config.js`). Wkompilowany przy buildzie – zmiana wymaga nowego builda.
- Zmienne `REACT_APP_*` trafiają do publicznego bundla, więc nigdy nie umieszczaj w nich sekretów.
- Stylowanie: Bootstrap 5. Teksty UI po polsku.
- Kontrakt backendu: `GET /order/{id}` dla nieistniejącego zamówienia zwraca 200 z `id: null` (nie 404) – obsługuje to loader;
  id niebędące UUID daje 400. `POST /registration` dla nieistniejącego zamówienia daje 400.

## Deploy
Heroku, aplikacja `pigi-frontend`, stack heroku-24, buildpack `heroku/nodejs` (build `npm run build`, start `npm start`).
Ręcznie: `git push https://git.heroku.com/pigi-frontend.git main` (brak remote'u `heroku` w repo; push na GitHuba nie deployuje).
Zasady i plik deployu: główny `CLAUDE.md` i `deployments/`.
`server.js` (Express 5, ESM) zastąpił 2024-11-29 stary buildpack dla CRA, który przestał działać na Heroku –
nie usuwaj go bez zmiany sposobu hostingu. Fallback do `build/index.html` przez `app.use` (Express 5 nie przyjmuje `*`).
Brak `Procfile` → Heroku uruchamia `npm start`. Build na Heroku musi mieć devDependencies (Vite) – `npm ci` z lockfile.
