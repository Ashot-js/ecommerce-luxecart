// Shared constants for the LuxeCart frontend

/** Fallback product image — used when product.image_url is null */
export const PLACEHOLDER_IMAGE =
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600';

/** Fallback category photos by slug — used when category.image_url is null */
export const CATEGORY_IMAGES: Record<string, string> = {
  electronics: 'https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae?w=600',
  clothing: 'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=600',
  'home-garden': 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?w=600',
  sports: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600',
  books: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600',
};

/** Photo of the "All Products" tile on the home page */
export const ALL_PRODUCTS_IMAGE = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600';

/** Free shipping threshold in USD */
export const FREE_SHIPPING_THRESHOLD = 100;

/** Default tax rate */
export const TAX_RATE = 0.08;

/** Standard shipping cost when below threshold */
export const SHIPPING_COST = 9.99;

/** Matches the backend: products at or below this stock show in admin alerts */
export const LOW_STOCK_THRESHOLD = 5;
