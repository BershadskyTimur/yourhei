'use client';

import { useSyncExternalStore } from 'react';

// The element of an ad place. Until real ads are connected it is drawn only for an administrator (AdsFlag marks the page with
// data-ads="on"), and only in the browser: the HTML sent to visitors and search engines has no empty frames in it.
function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-ads'] });
  return () => observer.disconnect();
}
const adsOn = () => document.documentElement.dataset.ads === 'on';

export function AdPlace({ kind, label, size, className }: { kind: string; label: string; size: string; className: string }) {
  const shown = useSyncExternalStore(subscribe, adsOn, () => false);
  if (!shown) return null;
  return <aside aria-label={label} data-ad-slot={kind} data-ad-label={label} data-ad-size={size} className={className} />;
}
