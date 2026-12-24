import data from './brand.json';

type Localized = Readonly<Record<'en' | 'ar', string>>;
type Brand = Readonly<{
  name: string;
  shortName: string;
  tagline: Localized;
  logo: string;
  logoAlt: Localized;
  favicon: string;
  supportEmail: string;
}>;

export const brand: Brand = data;

export function brandText(key: 'tagline' | 'logoAlt', language: string): string {
  return brand[key][language.toLowerCase().split('-')[0] === 'ar' ? 'ar' : 'en'];
}
