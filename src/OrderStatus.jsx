/* eslint-disable react-refresh/only-export-components -- loader jest częścią trasy, nie komponentu */
import { data, isRouteErrorResponse, useLoaderData, useRevalidator, useRouteError } from 'react-router';
import Page from './Page.jsx';
import { ApiError, getOrderStatus } from './api.js';
import { resolveTheme } from './themes.jsx';

export async function orderStatusLoader({ params }) {
  try {
    return await getOrderStatus(params.id);
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) {
      throw data(null, { status: 404 });
    }
    throw data(null, { status: 503 });
  }
}

const NOT_FOUND_TEXT = 'Nie znaleziono rejestracji.';
const UNAVAILABLE_TEXT = 'Nie udało się sprawdzić zamówienia – spróbuj za chwilę.';
const DATE_FORMAT = new Intl.DateTimeFormat('pl-PL', {
  timeZone: 'Europe/Warsaw',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function formatDateTime(iso) {
  const parts = Object.fromEntries(DATE_FORMAT.formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  return `${parts.day}.${parts.month}.${parts.year} ${parts.hour}:${parts.minute}`;
}

// Jak MailFormat.money w mailach: „1 234,50 zł” (spacje nierozdzielające). Kwoty przychodzą już zaokrąglone
// do 2 miejsc przez backend; 'always' – grupowanie także dla 4 cyfr (pl-PL domyślnie grupuje od 5).
const MONEY_FORMAT = new Intl.NumberFormat('pl-PL', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  useGrouping: 'always',
});

function formatMoney(value) {
  return `${MONEY_FORMAT.format(Number(value ?? 0))}\u00a0zł`;
}

function formatQuantity(quantity, unit) {
  const number = Number(quantity).toLocaleString('pl-PL', { maximumFractionDigits: 3, useGrouping: false });
  return unit ? `${number} ${unit}` : number;
}

export function OrderStatusLoading() {
  return (
    <Page title="Twoje zamówienie">
      <p>Ładowanie zamówienia…</p>
    </Page>
  );
}

function PackageTable({ pkg, index }) {
  const headingId = `package-${index}`;
  return (
    <section className="status-package" aria-labelledby={headingId}>
      <h2 id={headingId}>{pkg.name}</h2>
      <table className="status-table">
        <thead>
          <tr>
            <th scope="col">Produkt</th>
            <th scope="col" className="num">Ilość</th>
            <th scope="col" className="num">Cena</th>
            <th scope="col" className="num">Koszt</th>
          </tr>
        </thead>
        <tbody>
          {pkg.parts.map((part, i) => (
            <tr key={`${part.code}-${i}`}>
              <td>{part.name}</td>
              <td className="num">{formatQuantity(part.quantity, part.unit)}</td>
              <td className="num">{part.unknown || part.price == null ? '—' : formatMoney(part.price)}</td>
              <td className="num">{part.unknown || part.cost == null ? '—' : formatMoney(part.cost)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={3}>Razem w paczce</th>
            <td className="num">{formatMoney(pkg.packageCost)}</td>
          </tr>
        </tfoot>
      </table>
    </section>
  );
}

function AmountRows({ cost }) {
  return (
    <>
      <tr>
        <th scope="row">Produkty (koszt rzeczywisty)</th>
        <td className="num">{formatMoney(cost.productsCost)}</td>
      </tr>
      <tr>
        <th scope="row">Transport</th>
        <td className="num">{formatMoney(cost.transportCost)}</td>
      </tr>
      <tr>
        <th scope="row">Torby</th>
        <td className="num">{formatMoney(cost.bagsCost)}</td>
      </tr>
    </>
  );
}

// koszty rzeczywiste z zapisanej płatności; podział jak w mailu „Do zapłaty”
function Settlement({ settlement }) {
  const { packages, total } = settlement;
  return (
    <section className="status-settlement" aria-labelledby="settlement">
      <h2 id="settlement">Rozliczenie</h2>
      {packages.map((pkg, i) => (
        <table className="status-table" key={`${pkg.name}-${i}`} aria-label={`Rozliczenie: ${pkg.name}`}>
          <caption>{pkg.name}</caption>
          {pkg.total == null ? (
            <tbody>
              <tr>
                <td>Koszt jeszcze niepodany</td>
              </tr>
            </tbody>
          ) : (
            <>
              <tbody>
                <AmountRows cost={pkg} />
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Razem za paczkę</th>
                  <td className="num">{formatMoney(pkg.total)}</td>
                </tr>
              </tfoot>
            </>
          )}
        </table>
      ))}
      {packages.length === 0 && (
        <table className="status-table" aria-label="Rozliczenie całego zamówienia">
          <tbody>
            <AmountRows cost={settlement} />
          </tbody>
        </table>
      )}
      {total == null ? (
        <p className="status-note">Nie wszystkie paczki mają już podany koszt – kwota do zapłaty pojawi się później.</p>
      ) : (
        <div className="status-total">
          <span>Do zapłaty</span>
          <strong>{formatMoney(total)}</strong>
        </div>
      )}
      {packages.length > 1 && (
        <p className="status-note">Koszt transportu jest podzielony według wagi paczek.</p>
      )}
    </section>
  );
}

export default function OrderStatus() {
  const status = useLoaderData();
  return (
    <Page
      theme={resolveTheme(status.theme)}
      title={status.orderName?.trim() ? `Twoje zamówienie: ${status.orderName}` : 'Twoje zamówienie'}
    >
      {status.registrationName && <p className="status-greeting">Rejestracja: {status.registrationName}</p>}
      {status.settlement && <Settlement settlement={status.settlement} />}
      {status.hasOrder ? (
        <>
          <p className="status-received">Otrzymaliśmy Twoje zamówienie</p>
          {status.lastEntryTime && (
            <p className="status-last-entry">Ostatni wpis: {formatDateTime(status.lastEntryTime)}</p>
          )}
          {status.packages.map((pkg, i) => (
            <PackageTable key={`${pkg.name}-${i}`} pkg={pkg} index={i} />
          ))}
          <div className="status-total">
            <span>Suma produktów</span>
            <strong>{formatMoney(status.productsCost)}</strong>
          </div>
          <p className="status-note">
            {status.settlement
              ? 'Ceny planowe z zamówienia – płatność według rozliczenia powyżej.'
              : 'Ceny planowe – koszt rzeczywisty podamy po realizacji zamówienia.'}
          </p>
          {status.hasUnknownProducts && (
            <p className="status-note">Część produktów nie występuje w cenniku – suma może być niepełna.</p>
          )}
        </>
      ) : (
        <>
          <p>Nie widzimy jeszcze Twojego zamówienia.</p>
          {status.formLink && (
            <a className="btn-pigi" href={status.formLink} target="_blank" rel="noopener noreferrer">
              Złóż zamówienie w formularzu
            </a>
          )}
        </>
      )}
    </Page>
  );
}

export function OrderStatusError() {
  const error = useRouteError();
  const { revalidate, state } = useRevalidator();
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <Page title="Twoje zamówienie">
      <div className="alert" role="alert">
        {notFound ? NOT_FOUND_TEXT : UNAVAILABLE_TEXT}
      </div>
      {!notFound && (
        <button type="button" className="btn-pigi" onClick={() => revalidate()} disabled={state === 'loading'}>
          Spróbuj ponownie
        </button>
      )}
    </Page>
  );
}
