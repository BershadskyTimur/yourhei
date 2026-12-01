'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { loadRates, useChosenCurrency } from '@/lib/catalog/currency-store';
import { convert } from '@/lib/matching/currency';
import type { Rates } from '@/lib/matching/types';

/** "≈ 52 000 $ a year" in the currency the visitor chose, under a yearly amount; nothing when it is already that currency. */
export function ConvertedYearly({ amount, currency }: { amount: number; currency: string }) {
  const t = useTranslations('Catalog');
  const locale = useLocale();
  const chosen = useChosenCurrency(locale);
  const [rates, setRates] = useState<Rates | null>(null);
  useEffect(() => {
    void loadRates().then(setRates);
  }, []);
  if (!rates || chosen === currency) return null;
  const value = convert(amount, currency, chosen, rates);
  if (value === null) return null;
  let text: string;
  try {
    text = new Intl.NumberFormat(locale, { style: 'currency', currency: chosen, maximumFractionDigits: 0 }).format(value);
  } catch {
    text = `${Math.round(value)} ${chosen}`;
  }
  return <span className="block text-sm text-muted">≈ {t('perYear', { price: text })}</span>;
}
