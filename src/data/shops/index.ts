import { validateShopConfig, type ShopConfig } from '../../lib/site-schema';

const rawModules = import.meta.glob('./*.json', { eager: true }) as Record<
  string,
  { default: unknown } | unknown
>;

const parsedShops: ShopConfig[] = Object.values(rawModules)
  .map((mod) => {
    const raw = typeof mod === 'object' && mod !== null && 'default' in mod ? (mod as { default: unknown }).default : mod;
    return validateShopConfig(raw);
  })
  .sort((a, b) => a.slug.localeCompare(b.slug));

export const ALL_SHOPS: ShopConfig[] = parsedShops;

export const FLAGSHIP_SLUGS = ['baan-khao-cafe', 'luxe-nail-studio', 'siam-pool-villa'] as const;

export const FLAGSHIP_SHOPS: ShopConfig[] = FLAGSHIP_SLUGS.map((slug) =>
  parsedShops.find((s) => s.slug === slug),
).filter((s): s is ShopConfig => Boolean(s));

export function getShopBySlug(slug: string): ShopConfig | undefined {
  return parsedShops.find((s) => s.slug === slug);
}
