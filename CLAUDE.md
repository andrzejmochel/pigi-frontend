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
- `src/routes.jsx`: tablica tras (data router): `/order-register/:id`, `/order-register-success/:id`, `/order-status/:id`, `/mail-confirm/:token`, `/` i `*` (`Home.jsx`)
- `src/Page.jsx`: wspólny układ ekranu (`Page({ theme, title, step, children })`): pas z marką, ozdobnikiem, pigułkami kroków i `<h1>`, potem treść
- `src/themes.jsx`: rejestr motywów `THEMES` i `resolveTheme(key)`
- `src/OrderRegister.jsx`: formularz rejestracji (`loader` pobiera zamówienie, `action` wysyła rejestrację, `errorElement`, `hydrateFallbackElement` z komunikatem ładowania)
- `src/OrderStatus.jsx`: publiczna strona „Twoje zamówienie” (status z arkusza; `GET /order/registrations/{id}/status` bez tokena; loader, `errorElement` z „Spróbuj ponownie” przy 503; motyw z odpowiedzi; `settlement` = rozliczenie paczek po wpisaniu kosztów rzeczywistych)
- `src/MailConfirm.jsx`: publiczne potwierdzenie otrzymania maila o kosztach (`/order/confirmations/{token}`: GET tylko czyta, potwierdza POST z przycisku – nie potwierdzać przy otwarciu, skanery poczty same otwierają linki)
- `src/OrderRegisterSuccess.jsx`: strona sukcesu (motyw z `?theme=`)
- `src/api.js`: jedyne miejsce z wywołaniami HTTP (fetch) i `ApiError`
- `src/main.jsx`, `src/App.css` (style i zmienne motywów), `src/test/setup.js`: wejście, style, setup testów

## Konwencje
- Dane przez loadery i akcje react-routera; wywołania HTTP wyłącznie w `src/api.js`, nie w komponentach.
- Adres backendu: `REACT_APP_API_URL`, czytany tylko w `src/api.js` jako `import.meta.env.REACT_APP_API_URL`
  (prefiks dopuszcza `envPrefix` w `vite.config.js`). Wkompilowany przy buildzie – zmiana wymaga nowego builda.
- Zmienne `REACT_APP_*` trafiają do publicznego bundla, więc nigdy nie umieszczaj w nich sekretów.
- Stylowanie: własny CSS w `src/App.css`; Bootstrap 5 tylko jako reset i alerty. Font systemowy (bez Google Fonts). Teksty UI po polsku.
- Motywy: klucze `default`, `christmas`, `easter`. Każdy ekran renderuje się przez `Page`, który przyjmuje motyw wyłącznie
  przez `resolveTheme(key)` (nieznana wartość, także `null`/`''`/`'__proto__'` → `default`). Kolory to zmienne CSS w blokach
  `[data-theme="..."]` w `App.css`. Nowy motyw: wpis w `THEMES` (`themes.jsx`; `label` i `Ornament` – komponent lub `null` = brak ozdobnika) + blok `[data-theme]` w `App.css`.
- Źródło motywu: opcjonalne pole `theme` z `GET /order/{id}` (backend jeszcze go nie zwraca – brak pola = `default`).
  Parametr `?theme=` na rejestracji działa tylko w dev (podgląd), na stronie sukcesu zawsze (rejestracja przekierowuje z `?theme=<klucz>`).
- Kontrakt backendu: `GET /order/{id}` dla nieistniejącego zamówienia zwraca 200 z `id: null` (nie 404) – obsługuje to loader;
  id niebędące UUID daje 400. `POST /registration` dla nieistniejącego zamówienia daje 400.

## Deploy
Heroku, aplikacja `pigi-frontend`, stack heroku-24, buildpack `heroku/nodejs` (build `npm run build`, start `npm start`).
Ręcznie: `git push https://git.heroku.com/pigi-frontend.git main` (brak remote'u `heroku` w repo; push na GitHuba nie deployuje).
Zasady i plik deployu: główny `CLAUDE.md` i `deployments/`.
`server.js` (Express 5, ESM) zastąpił 2024-11-29 stary buildpack dla CRA, który przestał działać na Heroku –
nie usuwaj go bez zmiany sposobu hostingu. Fallback do `build/index.html` przez `app.use` (Express 5 nie przyjmuje `*`).
Brak `Procfile` → Heroku uruchamia `npm start`. Build na Heroku musi mieć devDependencies (Vite) – `npm ci` z lockfile.
