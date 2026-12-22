import { describe, expect, it } from 'vitest';
import { ALL_SHOPS, FLAGSHIP_SHOPS, getShopBySlug } from './index';

describe('Shop Registry & Schema Validation', () => {
  it('loads and validates all 3 flagship showcase demos', () => {
    expect(FLAGSHIP_SHOPS).toHaveLength(3);
    expect(getShopBySlug('baan-khao-cafe')?.template).toBe('cafe-menu');
    expect(getShopBySlug('luxe-nail-studio')?.template).toBe('clinic-salon');
    expect(getShopBySlug('siam-pool-villa')?.template).toBe('sale-page');
  });

  it('ensures every registered shop has unique slug and valid data', () => {
    const slugs = ALL_SHOPS.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const shop of ALL_SHOPS) {
      expect(shop.name.length).toBeGreaterThan(0);
      expect(shop.heroImage.length).toBeGreaterThan(0);
    }
  });
});
