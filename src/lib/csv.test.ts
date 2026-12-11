import { describe, expect, it } from 'vitest';
import { csvCell } from './csv';
import { sameSitePath } from './safe-url';

describe('csvCell', () => {
  it('keeps a text from being run as a formula', () => {
    expect(csvCell('=1+1')).toBe("'=1+1");
    expect(csvCell('@cmd')).toBe("'@cmd");
    expect(csvCell('a;=HYPERLINK("x")')).toBe('"a;\'=HYPERLINK(""x"")"');
  });
  it('leaves numbers and ordinary text as they are', () => {
    expect(csvCell(-5)).toBe('-5');
    expect(csvCell('Berlin, DE')).toBe('"Berlin, DE"');
    expect(csvCell(null)).toBe('');
  });
});

describe('sameSitePath', () => {
  it('accepts a page of this site only', () => {
    expect(sameSitePath('/ru/institutions/de')).toBe('/ru/institutions/de');
    for (const bad of ['//evil.example', '/\\evil.example', '/\t/evil.example', 'https://evil.example', 'javascript:alert(1)', 7]) expect(sameSitePath(bad), String(bad)).toBeNull();
  });
});
