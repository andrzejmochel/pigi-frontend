# pigi-frontend

Aplikacja dla klientów. Create React App, React 17, Node 22.x (patrz `engines`).
Zależności zablokowane w `package-lock.json` – instaluj przez `npm ci`, zmiany wersji tylko świadomie (`npm install <pakiet>`).
`typescript` jest przypięty do 4.x w devDependencies, bo CRA 5 nie przyjmuje nowszego (bez tego `npm ci` pada).

## Komendy
- Dev: `npm run start-old` (react-scripts, port 3000)
- Produkcyjnie / Heroku: `npm run build` + `npm start` (Express, `server.js` serwuje build)
- Testy: `npm test`
- Mock backendu: `npm run mock-server` (json-server, `mock-server/`)

## Struktura
- `src/store/<obszar>/`: Redux Toolkit + redux-saga (order, signin, signup, registrations, router)
- `src/components/<Komponent>/`: komponenty widoków
- `src/api/`: wywołania backendu (axios), `AuthService`
- Routing: react-router 5 + connected-react-router

## Deploy
Heroku, aplikacja `pigi-frontend`, stack heroku-24, buildpack `heroku/nodejs` (build `npm run build`, start `npm start`).
Ręcznie: `git push https://git.heroku.com/pigi-frontend.git main` (brak remote'u `heroku` w repo; push na GitHuba nie deployuje).
Zasady i plik deployu: główny `CLAUDE.md` i `deployments/`.
`server.js` (Express) zastąpił 2024-11-29 stary buildpack dla CRA, który przestał działać na Heroku –
nie usuwaj go bez zmiany sposobu hostingu. Brak `Procfile` → Heroku uruchamia `npm start`.

## Konwencje
- Logikę asynchroniczną i wywołania API umieszczaj w sagach, nie w komponentach.
- Stylowanie: Bootstrap 5.
- Adres backendu: `REACT_APP_API_URL` (`src/Url.js`), wkompilowany przy buildzie – zmiana wymaga nowego builda.
- Zmienne `REACT_APP_*` są wkompilowywane przy buildzie, więc nigdy nie umieszczaj w nich sekretów.

## Znany dług techniczny (nie ruszaj bez prośby)
- Stare wersje: React 17, react-router 5, connected-react-router, jQuery.
- Katalog `git/` w root wygląda na przypadkowy. Do sprawdzenia.
