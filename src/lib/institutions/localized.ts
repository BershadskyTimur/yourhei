import { FALLBACK_ORDER } from '@/config/locales';
import type { LocalizedText } from './types';

export interface PickedText {
  text: string;
  /** true when the text is not in the requested language (show "translation unavailable"). */
  isFallback: boolean;
}

/**
 * Picks the text for the site language; if missing falls back to English, then Russian,
 * then the original (SPEC.md section 4).
 */
/** Some registers list one provider with all its campuses ("ILSC - Australia; ILSC - Brisbane; ..."): show the first name only. */
const firstName = (s: string): string => (s.includes(';') ? s.split(';')[0].trim() : s);

export function pickLocalized(value: LocalizedText | undefined, locale: string): PickedText {
  const picked = pickText(value, locale);
  return { text: firstName(picked.text), isFallback: picked.isFallback };
}

/** The same choice of language for running text (descriptions, rules, eligibility): the text is never cut at a ";". */
export function pickText(value: LocalizedText | undefined, locale: string): PickedText {
  // The English site never shows Cyrillic: an "en" value that holds Russian text (a bad import) counts as missing, and
  // English never falls back to Russian or to any other Cyrillic text.
  const usable = (code: string): string | undefined => {
    const v = value?.[code];
    if (!v) return undefined;
    return locale === 'en' && hasCyrillic(v) ? undefined : v;
  };
  const direct = usable(locale);
  if (direct) return { text: direct, isFallback: false };
  const order = locale === 'en' ? ['original', ...Object.keys(value ?? {}).filter((c) => c !== 'ru')] : [...FALLBACK_ORDER, 'original'];
  for (const code of order) {
    const v = usable(code);
    if (v) return { text: v, isFallback: true };
  }
  return { text: '', isFallback: true };
}

/** Whether the text contains Cyrillic letters. */
export function hasCyrillic(text: string): boolean {
  return /[А-Яа-яЁё]/.test(text);
}
