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

  it('rejestr: wymagane klucze i poprawne wpisy', () => {
    expect(Object.keys(THEMES)).toEqual(expect.arrayContaining(['default', 'christmas', 'easter']));
    for (const t of Object.values(THEMES)) {
      expect(typeof t.label).toBe('string');
      expect(t.label).not.toBe('');
      expect(t.Ornament === null || typeof t.Ornament === 'function').toBe(true);
    }
  });
});
