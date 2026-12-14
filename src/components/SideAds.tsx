import type { ReactNode } from 'react';
import { ADS_CONNECTED } from '@/config/ads';
import { AdSlot } from './AdSlot';

/** Content with a vertical ad column on each side (wide screens only). Without a connected ad network: the content alone. */
export function SideAds({ children }: { children: ReactNode }) {
  if (!ADS_CONNECTED) return <div className="mx-auto max-w-[1500px] px-4">{children}</div>;
  const rail = (
    <div data-ad-column className="hidden xl:block">
      <div className="sticky top-24">
        <AdSlot kind="skyscraper" />
      </div>
    </div>
  );
  return (
    <div className="ads-side-grid mx-auto grid max-w-[1500px] gap-6 px-4">
      {rail}
      <div className="min-w-0">{children}</div>
      {rail}
    </div>
  );
}
