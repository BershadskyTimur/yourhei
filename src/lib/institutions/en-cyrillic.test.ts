import { describe, expect, it } from 'vitest';
import { pickLocalized, pickText } from './localized';

describe('the English site never shows Russian text', () => {
  it('ignores an "en" value written in Cyrillic and shows the original name', () => {
    const names = { en: 'Берлинская школа экономики и права (HWR)', original: 'HWR Berlin', ru: 'Берлинская школа экономики и права (HWR)' };
    expect(pickLocalized(names, 'en').text).toBe('HWR Berlin');
  });
  it('does not fall back to Russian when English is missing', () => {
    expect(pickLocalized({ ru: 'Шарите', original: 'Charité' }, 'en').text).toBe('Charité');
    expect(pickText({ ru: 'Шарите' }, 'en').text).toBe('');
    expect(pickLocalized({ ru: 'Шарите', de: 'Charité' }, 'en').text).toBe('Charité');
  });
  it('keeps the old order for the other languages', () => {
    expect(pickLocalized({ ru: 'Шарите', en: 'Charité' }, 'de').text).toBe('Charité');
    expect(pickLocalized({ ru: 'Шарите', original: 'Charité' }, 'es').text).toBe('Шарите');
  });
});
