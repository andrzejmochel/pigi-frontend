import { resolveTheme, THEMES } from './themes.jsx';

const STEP_LABELS = ['1 · Rejestracja', '2 · Formularz Google'];

export default function Page({ theme = 'default', title, step, children }) {
  const key = resolveTheme(theme);
  const { Ornament } = THEMES[key];
  return (
    <div className="page" data-theme={key}>
      <header className="page-band">
        <div className="page-brand-row">
          <span className="page-brand">Pigi</span>
          {Ornament && <Ornament />}
        </div>
        {step && (
          <ol className="steps">
            {STEP_LABELS.map((label, i) => (
              <li
                key={label}
                className={'step' + (step === i + 1 ? ' active' : '')}
                aria-current={step === i + 1 ? 'step' : undefined}
              >
                {label}
                {step > i + 1 ? ' ✓' : ''}
              </li>
            ))}
          </ol>
        )}
        {title && <h1>{title}</h1>}
      </header>
      <main className="page-body">{children}</main>
    </div>
  );
}
