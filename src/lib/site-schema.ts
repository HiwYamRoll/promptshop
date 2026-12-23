import { z } from 'zod';

export const CatalogOptionChoiceSchema = z.object({
  label: z.string().min(1),
  labelEn: z.string().optional(),
  priceDelta: z.number().default(0),
});

export const CatalogOptionGroupSchema = z.object({
  name: z.string().min(1),
  nameEn: z.string().optional(),
  required: z.boolean().default(true),
  choices: z.array(CatalogOptionChoiceSchema).min(1),
});

export const CatalogItemSchema = z.object({
  id: z.string().min(1),
  category: z.string().min(1),
  categoryEn: z.string().optional(),
  name: z.string().min(1),
  nameEn: z.string().optional(),
  price: z.number().nonnegative(),
  originalPrice: z.number().nonnegative().optional(),
  description: z.string().default(''),
  descriptionEn: z.string().optional(),
  image: z.string().optional(),
  badge: z.string().optional(),
  durationMinutes: z.number().int().positive().optional(),
  available: z.boolean().default(true),
  recommended: z.boolean().default(false),
  optionGroups: z.array(CatalogOptionGroupSchema).optional(),
});

export const SalePackageSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  nameEn: z.string().optional(),
  subtitle: z.string().default(''),
  priceWeekday: z.number().nonnegative(),
  priceWeekend: z.number().nonnegative(),
  maxGuests: z.number().int().positive().default(6),
  extraGuestFee: z.number().nonnegative().default(500),
  depositPercent: z.number().min(10).max(100).default(50),
  highlights: z.array(z.string()).default([]),
  recommended: z.boolean().default(false),
});

export const ShopFaqSchema = z.object({
  q: z.string().min(1),
  a: z.string().min(1),
});

export const CurrencyCodeSchema = z.enum(['THB', 'USD', 'EUR', 'GBP', 'AUD', 'SGD']);
export type CurrencyCode = z.infer<typeof CurrencyCodeSchema>;

export const ShopConfigSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/, 'slug ต้องเป็นตัวพิมพ์เล็ก ตัวเลข หรือขีดกลางเท่านั้น'),
  template: z.enum(['cafe-menu', 'clinic-salon', 'sale-page']),
  isPreviewDemo: z.boolean().default(true),
  defaultLang: z.enum(['th', 'en']).default('th'),
  currency: CurrencyCodeSchema.default('THB'),
  unitLabelTh: z.string().optional(),
  unitLabelEn: z.string().optional(),
  name: z.string().min(1),
  nameEn: z.string().optional(),
  tagline: z.string().min(1),
  taglineEn: z.string().optional(),
  categoryLabel: z.string().min(1),
  heroImage: z.string().min(1),
  secondaryImage: z.string().optional(),
  address: z.string().min(1),
  district: z.string().min(1),
  openHours: z.string().min(1),
  phone: z.string().optional(),
  whatsappNumber: z.string().optional(),
  contactEmail: z.string().optional(),
  lineOaId: z.string().optional(),
  lineUrl: z.string().optional(),
  facebookUrl: z.string().optional(),
  instagramHandle: z.string().optional(),
  googleMapsUrl: z.string().optional(),
  promptPayTarget: z.string().optional(),
  promptPayAccountName: z.string().optional(),
  googleSheetCsvUrl: z.string().optional(),
  bilingual: z.boolean().default(true),
  bookingTimeSlots: z.array(z.string()).optional(),
  highlights: z.array(z.string()).default([]),
  items: z.array(CatalogItemSchema).default([]),
  salePackages: z.array(SalePackageSchema).optional(),
  faqs: z.array(ShopFaqSchema).optional(),
  theme: z.object({
    primary: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    surface: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    ink: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  }),
});

export type CatalogOptionChoice = z.infer<typeof CatalogOptionChoiceSchema>;
export type CatalogOptionGroup = z.infer<typeof CatalogOptionGroupSchema>;
export type CatalogItem = z.infer<typeof CatalogItemSchema>;
export type SalePackage = z.infer<typeof SalePackageSchema>;
export type ShopFaq = z.infer<typeof ShopFaqSchema>;
export type ShopConfig = z.infer<typeof ShopConfigSchema>;

export function validateShopConfig(input: unknown): ShopConfig {
  return ShopConfigSchema.parse(input);
}
