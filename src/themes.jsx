/* eslint-disable react-refresh/only-export-components -- rejestr motywów razem z ozdobnikami */
function ChristmasOrnament() {
  return (
    <svg className="ornament" width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="#fcd34d"
        d="M12 1.5l3.1 6.7 7.3.8-5.4 5 1.5 7.2L12 17.5l-6.5 3.7 1.5-7.2-5.4-5 7.3-.8z"
      />
    </svg>
  );
}

function EasterOrnament() {
  return (
    <svg className="ornament" width="24" height="26" viewBox="0 0 24 26" aria-hidden="true" focusable="false">
      <path fill="#f9a8d4" d="M12 1C7 1 3 11 3 16.5 3 21.2 7 25 12 25s9-3.8 9-8.5C21 11 17 1 12 1z" />
      <path
        fill="none"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        d="M4 16c2-2 3.5-2 5 0s3 2 5 0 3.5-2 6 0"
      />
    </svg>
  );
}

export const THEMES = {
  default: { label: 'Podstawowy', Ornament: null },
  christmas: { label: 'Boże Narodzenie', Ornament: ChristmasOrnament },
  easter: { label: 'Wielkanoc', Ornament: EasterOrnament },
};

export function resolveTheme(key) {
  return typeof key === 'string' && Object.hasOwn(THEMES, key) ? key : 'default';
}
