/* eslint-disable react-refresh/only-export-components -- loader/akcja są częścią trasy, nie komponentu */
import {
  data,
  Form,
  isRouteErrorResponse,
  useActionData,
  useLoaderData,
  useNavigation,
  useRevalidator,
  useRouteError,
} from 'react-router';
import Page from './Page.jsx';
import { ApiError, confirmMail, getMailConfirmation } from './api.js';
import { resolveTheme } from './themes.jsx';

const isNotFound = (e) => e instanceof ApiError && (e.status === 404 || e.status === 400);

// Otwarcie strony tylko czyta stan: programy pocztowe same otwierają linki z maili, potwierdza dopiero przycisk (POST).
export async function mailConfirmLoader({ params }) {
  try {
    return await getMailConfirmation(params.token);
  } catch (e) {
    throw data(null, { status: isNotFound(e) ? 404 : 503 });
  }
}

export async function mailConfirmAction({ params }) {
  try {
    return { confirmation: await confirmMail(params.token) };
  } catch (e) {
    if (isNotFound(e)) {
      throw data(null, { status: 404 });
    }
    return data({ error: 'Nie udało się zapisać potwierdzenia – spróbuj ponownie.' }, { status: 503 });
  }
}

// Odpowiedź potwierdzenia ma już pełny stan; ponowny odczyt mógłby się nie udać i ukryć udane potwierdzenie.
export const mailConfirmShouldRevalidate = ({ formMethod, defaultShouldRevalidate }) =>
  formMethod ? false : defaultShouldRevalidate;

export function MailConfirmLoading() {
  return (
    <Page title="Potwierdzenie otrzymania">
      <p>Ładowanie…</p>
    </Page>
  );
}

export default function MailConfirm() {
  const loaded = useLoaderData();
  const actionData = useActionData();
  const submitting = useNavigation().state === 'submitting';
  const { orderName, theme, confirmedAt } = actionData?.confirmation ?? loaded;
  const order = orderName?.trim() ? `„${orderName}”` : '';
  return (
    <Page theme={resolveTheme(theme)} title="Potwierdzenie otrzymania">
      {confirmedAt ? (
        <div role="status">
          <p className="status-received">Dziękujemy, otrzymanie informacji jest potwierdzone.</p>
          <p>Możesz zamknąć tę stronę.</p>
        </div>
      ) : (
        <Form method="post">
          <p>Potwierdź, że dotarła do Ciebie informacja o koszcie zamówienia {order}.</p>
          {actionData?.error && (
            <div className="alert" role="alert">
              {actionData.error}
            </div>
          )}
          <button type="submit" className="btn-pigi" disabled={submitting}>
            {submitting ? 'Zapisuję…' : 'Potwierdzam otrzymanie'}
          </button>
        </Form>
      )}
    </Page>
  );
}

export function MailConfirmError() {
  const error = useRouteError();
  const { revalidate, state } = useRevalidator();
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <Page title="Potwierdzenie otrzymania">
      <div className="alert" role="alert">
        {notFound
          ? 'Ten link jest nieprawidłowy albo już nieaktualny.'
          : 'Nie udało się otworzyć potwierdzenia – spróbuj za chwilę.'}
      </div>
      {!notFound && (
        <button type="button" className="btn-pigi" onClick={() => revalidate()} disabled={state === 'loading'}>
          Spróbuj ponownie
        </button>
      )}
    </Page>
  );
}
