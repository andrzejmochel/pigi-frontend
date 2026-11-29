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
} from 'react-router';
import parse from 'html-react-parser';
import { ApiError, getOrder, registerOrder } from './api.js';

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
    <div className="auth-wrapper">
      <div className="auth-inner">
        <p>Ładowanie zamówienia…</p>
      </div>
    </div>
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
    return redirect('/order-register-success/' + registration.id);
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
  const { name, description } = useLoaderData();
  const actionData = useActionData();
  const submitting = useNavigation().state === 'submitting';
  return (
    <div className="auth-wrapper">
      <div className="auth-inner">
        <Form method="post">
          <h3>Zarejestruj się do zamówienia '{name}'</h3>
          {typeof description === 'string' && description !== '' && <div>{parse(description)}</div>}
          <p>Poniższe dane będą przechowywane tylko w ramach zamówienia.</p>
          {actionData?.error && (
            <div className="alert alert-danger" role="alert">
              {actionData.error}
            </div>
          )}
          <div className="form-group">
            <label htmlFor="name">Nazwa</label>
            <input
              id="name"
              name="name"
              type="text"
              className="form-control"
              placeholder="Wprowadź nazwę zamawiającego"
              defaultValue={actionData?.values?.name ?? ''}
            />
          </div>
          <div className="form-group required">
            <label className="control-label" htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              required
              type="email"
              className="form-control"
              placeholder="Wprowadź email kontaktowy"
              defaultValue={actionData?.values?.email ?? ''}
            />
          </div>
          <button type="submit" className="btn btn-dark btn-lg btn-block" disabled={submitting}>
            {submitting ? 'Rejestruję…' : 'Zarejestruj'}
          </button>
        </Form>
      </div>
    </div>
  );
}

export function OrderRegisterError() {
  const error = useRouteError();
  const text =
    isRouteErrorResponse(error) && error.status === 404
      ? 'Wskazane zamówienie nie istnieje'
      : 'Nie udało się pobrać zamówienia. Sprawdź połączenie i odśwież stronę.';
  return (
    <div className="auth-wrapper">
      <div className="auth-inner">
        <div className="alert alert-danger" role="alert">
          {text}
        </div>
      </div>
    </div>
  );
}
