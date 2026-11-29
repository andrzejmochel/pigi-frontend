import { useParams, useSearchParams } from 'react-router';
import Page from './Page.jsx';
import { resolveTheme } from './themes.jsx';

export default function OrderRegisterSuccess() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const theme = resolveTheme(params.get('theme'));
  return (
    <Page theme={theme} title="Rejestracja zakończona" step={2}>
      <p>Twój identyfikator: <b>{id}</b></p>
      <p>
        Otrzymasz link do formularza Google, w którym złożysz zamówienie.
        Nie zmieniaj w nim pola „Identyfikator”.
      </p>
      <p>Każde zamówienie złożone z tym samym identyfikatorem traktujemy jako osobną paczkę.</p>
      <p className="page-footer">Dane przechowujemy tylko na potrzeby tego zamówienia.</p>
    </Page>
  );
}
