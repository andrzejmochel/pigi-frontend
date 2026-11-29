/* eslint-disable react-refresh/only-export-components -- loader/akcja są częścią trasy, nie komponentu */
import {
  data,
  Form,
  isRouteErrorResponse,
  redirect,
  useActionData,
  useLoaderData,
  useNavigation,
  useRouteError,
  useSearchParams,
} from 'react-router';
import parse from 'html-react-parser';
import Page from './Page.jsx';
import { ApiError, getOrder, registerOrder } from './api.js';
import { resolveTheme } from './themes.jsx';

export async function orderRegisterLoader({ params }) {
  let order;
  try {
    order = await getOrder(params.id);
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) {
      throw data(null, { status: 404 });
    }
    throw data(null, { status: 503 });
  }
  if (order?.id == null) {
    throw data(null, { status: 404 });
  }
  return order;
}

export function OrderRegisterLoading() {
  return (
    <Page title="Rejestracja do zamówienia">
      <p>Ładowanie zamówienia…</p>
    </Page>
  );
}

function registrationErrorText(status) {
  switch (status) {
    case 400:
      return 'Wprowadzono niepoprawne dane';
    case 404:
      return 'Wskazane zamówienie już nie istnieje';
    default:
      return 'Błąd zapisu, spróbuj ponownie';
  }
}

export async function orderRegisterAction({ request, params }) {
  const form = await request.formData();
  const name = form.get('name');
  const email = form.get('email');
  const theme = resolveTheme(form.get('theme'));
  try {
    const registration = await registerOrder({
      id: crypto.randomUUID(),
      orderId: params.id,
      name,
      email,
    });
    if (registration?.id == null) {
      return data({ error: registrationErrorText(), values: { name, email } }, { status: 502 });
    }
    return redirect('/order-register-success/' + registration.id + '?theme=' + theme);
  } catch (e) {
    if (e instanceof ApiError) {
      // status >= 400 – react-router nie odświeża loadera po takiej akcji
      return data(
        { error: registrationErrorText(e.status), values: { name, email } },
        { status: e.status || 503 },
      );
    }
    throw e;
  }
}

export default function OrderRegister() {
  const { name, description, theme: orderTheme } = useLoaderData();
  const actionData = useActionData();
  const submitting = useNavigation().state === 'submitting';
  const [searchParams] = useSearchParams();
  const preview = import.meta.env.DEV ? searchParams.get('theme') : null;
  const theme = preview !== null && resolveTheme(preview) === preview ? preview : resolveTheme(orderTheme);
  return (
    <Page theme={theme} title={name || 'Rejestracja do zamówienia'} step={1}>
      <Form method="post">
        <input type="hidden" name="theme" value={theme} />
        {typeof description === 'string' && description !== '' && (
          <div className="order-description">{parse(description)}</div>
        )}
        {actionData?.error && (
          <div className="alert" role="alert">
            {actionData.error}
          </div>
        )}
        <div className="field">
          <label htmlFor="name">Nazwa (opcjonalnie)</label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="np. Jan Kowalski"
            defaultValue={actionData?.values?.name ?? ''}
          />
        </div>
        <div className="field">
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            name="email"
            required
            type="email"
            placeholder="adres do kontaktu"
            defaultValue={actionData?.values?.email ?? ''}
          />
        </div>
        <button type="submit" className="btn-pigi" disabled={submitting}>
          {submitting ? 'Rejestruję…' : 'Zarejestruj się'}
        </button>
        <p className="page-footer">Dane przechowujemy tylko na potrzeby tego zamówienia.</p>
      </Form>
    </Page>
  );
}

export function OrderRegisterError() {
  const error = useRouteError();
  const text =
    isRouteErrorResponse(error) && error.status === 404
      ? 'Wskazane zamówienie nie istnieje'
      : 'Nie udało się pobrać zamówienia. Sprawdź połączenie i odśwież stronę.';
  return (
    <Page title="Rejestracja do zamówienia">
      <div className="alert" role="alert">
        {text}
      </div>
    </Page>
  );
}
