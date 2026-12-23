import { describe, expect, it } from 'vitest';
import {
  FLAGSHIP_SHOPS,
  GALLERY_SHOPS,
  getShopBySlugSync,
  loadAllShops,
  loadShopBySlug,
} from './index';

describe('Shop Registry & Schema Validation', () => {
  it('loads and validates all 3 flagship and 12 gallery showcase demos synchronously', () => {
    expect(FLAGSHIP_SHOPS).toHaveLength(3);
    expect(GALLERY_SHOPS).toHaveLength(12);
    expect(getShopBySlugSync('baan-khao-cafe')?.template).toBe('cafe-menu');
    expect(getShopBySlugSync('luxe-nail-studio')?.template).toBe('clinic-salon');
    expect(getShopBySlugSync('siam-pool-villa')?.template).toBe('sale-page');
  });

  it('lazy-loads and schema-validates every registered shop with unique slugs', async () => {
    const allShops = await loadAllShops();
    expect(allShops.length).toBeGreaterThanOrEqual(99);
    const slugs = allShops.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const shop of allShops) {
      expect(shop.name.length).toBeGreaterThan(0);
      expect(shop.heroImage.length).toBeGreaterThan(0);
    }

    const dynamic = await loadShopBySlug('waves-surf-sydney');
    expect(dynamic?.currency).toBe('AUD');
    expect(await loadShopBySlug('nonexistent-shop-xyz')).toBeUndefined();
  });
});
