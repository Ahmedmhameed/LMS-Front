import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { brand, brandText } from '../config/brand';

export function BrandLogo({ className }: { className?: string }) {
  const { i18n } = useTranslation();
  return <img src={brand.logo} alt={brandText('logoAlt', i18n.language)} className={className} />;
}

export function BrandWordmark({ className, badgeClassName }: { className?: string; badgeClassName?: string }): ReactNode {
  const prefix = `${brand.shortName} `;
  if (!badgeClassName || !brand.name.startsWith(prefix)) {
    return <span className={className}>{brand.name}</span>;
  }

  return (
    <span className={className}>
      {brand.shortName}{' '}
      <span className={badgeClassName}>{brand.name.slice(prefix.length)}</span>
    </span>
  );
}
