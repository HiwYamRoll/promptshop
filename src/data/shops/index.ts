import { validateShopConfig, type ShopConfig } from '../../lib/site-schema';
import baanKhaoCafe from './baan-khao-cafe.json';
import luxeNailStudio from './luxe-nail-studio.json';
import siamPoolVilla from './siam-pool-villa.json';
import phuketDivingClub from './phuket-diving-club.json';
import goKrabiTours from './go-krabi-tours.json';
import surinPhuketMuaythai from './surin-phuket-muaythai.json';
import smileOrganicCooking from './smile-organic-cooking.json';
import peekabrewSg from './peekabrew-sg.json';
import paintedNailBarSg from './painted-nail-bar-sg.json';
import ubudSurfSchool from './ubud-surf-school.json';
import auDentalSilom from './au-dental-silom.json';
import tgEngineerSolar from './tg-engineer-solar.json';

type JsonModuleLoader = () => Promise<{ default: unknown } | unknown>;

const shopLoaders = import.meta.glob('./*.json') as Record<string, JsonModuleLoader>;

const EAGER_GALLERY_RAW: unknown[] = [
  baanKhaoCafe,
  luxeNailStudio,
  siamPoolVilla,
  phuketDivingClub,
  goKrabiTours,
  surinPhuketMuaythai,
  smileOrganicCooking,
  peekabrewSg,
  paintedNailBarSg,
  ubudSurfSchool,
  auDentalSilom,
  tgEngineerSolar,
];

const shopCache = new Map<string, ShopConfig>();
for (const raw of EAGER_GALLERY_RAW) {
  const parsed = validateShopConfig(raw);
  shopCache.set(parsed.slug, parsed);
}

export const FLAGSHIP_SLUGS = ['baan-khao-cafe', 'luxe-nail-studio', 'siam-pool-villa'] as const;

export const FLAGSHIP_SHOPS: ShopConfig[] = FLAGSHIP_SLUGS.map((slug) => shopCache.get(slug)).filter(
  (s): s is ShopConfig => Boolean(s),
);

export const GALLERY_SHOPS: ShopConfig[] = EAGER_GALLERY_RAW.map((raw) => {
  const slug = (raw as { slug: string }).slug;
  return shopCache.get(slug)!;
});

export const TOTAL_SHOP_COUNT = Object.keys(shopLoaders).length;

export function getShopBySlugSync(slug: string): ShopConfig | undefined {
  return shopCache.get(slug);
}

export async function loadShopBySlug(slug: string): Promise<ShopConfig | undefined> {
  const cached = shopCache.get(slug);
  if (cached) return cached;

  const loader = shopLoaders[`./${slug}.json`];
  if (!loader) return undefined;

  const mod = await loader();
  const raw =
    typeof mod === 'object' && mod !== null && 'default' in mod
      ? (mod as { default: unknown }).default
      : mod;
  const parsed = validateShopConfig(raw);
  shopCache.set(parsed.slug, parsed);
  return parsed;
}

export async function loadAllShops(): Promise<ShopConfig[]> {
  const entries = Object.entries(shopLoaders);
  const loaded = await Promise.all(
    entries.map(async ([, loader]) => {
      const mod = await loader();
      const raw =
        typeof mod === 'object' && mod !== null && 'default' in mod
          ? (mod as { default: unknown }).default
          : mod;
      const parsed = validateShopConfig(raw);
      shopCache.set(parsed.slug, parsed);
      return parsed;
    }),
  );
  return loaded.sort((a, b) => a.slug.localeCompare(b.slug));
}
