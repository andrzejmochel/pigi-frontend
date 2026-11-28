# pigi-frontend

Aplikacja dla klientów. Create React App, React 17, Node 20.5.1 (patrz `engines`).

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

## Konwencje
- Logikę asynchroniczną i wywołania API umieszczaj w sagach, nie w komponentach.
- Stylowanie: Bootstrap 5.
- Adres backendu: TODO (skąd jest brany: zmienna REACT_APP_*, proxy, server.js?)
- Zmienne `REACT_APP_*` są wkompilowywane przy buildzie, więc nigdy nie umieszczaj w nich sekretów.

## Znany dług techniczny (nie ruszaj bez prośby)
- Stare wersje: React 17, react-router 5, connected-react-router, jQuery.
- Katalog `git/` w root wygląda na przypadkowy. Do sprawdzenia.
