import { describe, expect, it } from 'vitest';
import { resolveTheme, THEMES } from './themes.jsx';

describe('resolveTheme', () => {
  it('resolveTheme zwraca znany klucz', () => {
    expect(resolveTheme('christmas')).toBe('christmas');
    expect(resolveTheme('easter')).toBe('easter');
    expect(resolveTheme('default')).toBe('default');
  });

  it('resolveTheme: nieznane wartości → default', () => {
    for (const v of ['Christmas', '', null, undefined, 42, '__proto__', 'toString']) {
      expect(resolveTheme(v)).toBe('default');
    }
  });

  it('rejestr ma etykiety', () => {
    expect(Object.values(THEMES).map((t) => t.label)).toEqual(['Podstawowy', 'Boże Narodzenie', 'Wielkanoc']);
  });
});
