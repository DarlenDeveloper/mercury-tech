import { cache } from "react";
import { fetchProducts, fetchProductById, fetchRate, fetchHomepageConfig, type FirestoreProduct, type HomepageConfig } from "./firestore";
import { type Product } from "./products";

/** Cached homepage config (flash sale selection). */
export const getHomepageConfig = cache(async (): Promise<HomepageConfig> => {
  return fetchHomepageConfig();
});

/**
 * Builds the flash-sale row: each selected product with its admin-set promo
 * price applied as the current price and the original price struck through.
 * Sale prices come from config (USD) and are converted with the live rate;
 * the product records themselves are never modified.
 *
 * Performance: fetches only the specific product documents referenced in the
 * flash sale config rather than scanning the entire products collection.
 */
export const getFlashSaleProducts = cache(
  async (): Promise<{ title: string; products: Product[] }> => {
    const [cfg, rate] = await Promise.all([
      fetchHomepageConfig(),
      fetchRate(),
    ]);

    // Fetch only the specific products in the flash sale (parallel individual
    // doc reads) instead of loading the entire products collection.
    const products = (
      await Promise.all(
        cfg.flashSale.map(async (entry): Promise<Product | null> => {
          const fp = await fetchProductById(entry.id);
          if (!fp) return null;
          const base = mapProduct(fp, rate);
          const salePrice = Math.round(entry.salePriceUsd * rate);
          // Only treat it as a deal if the promo price is actually lower.
          return {
            ...base,
            price: salePrice,
            priceUsd: salePrice < base.price ? entry.salePriceUsd : fp.priceUsd,
            oldPrice: salePrice < base.price ? base.price : undefined,
          };
        })
      )
    ).filter((p): p is Product => p !== null);

    return { title: cfg.flashSaleTitle, products };
  }
);

/** Maps a raw Firestore product to the frontend Product type. */
function mapProduct(p: FirestoreProduct, rate: number): Product {
  return {
    id: p.id,
    name: p.name,
    description: p.shortDescription || p.description || "",
    category: p.category,
    categoryId: p.categoryId,
    subcategorySlugs: p.subcategorySlugs,
    price: Math.round(p.priceUsd * rate),
    priceUsd: p.priceUsd,
    oldPrice: undefined,
    rating: 4.5,
    reviews: "0 Reviews",
    image: p.image ?? "/placeholder-product.svg",
    gallery: p.images && p.images.length > 0 ? p.images : undefined,
    stock: p.stock,
    status: p.status,
    brand: p.brand,
    overview: p.description,
    specs: p.specifications
      ? Object.entries(p.specifications).map(([spec, details]) => ({
          spec,
          details,
          moreInfo: "",
          remarks: "",
        }))
      : undefined,
  };
}

/** Fetches a single product by ID (efficient — one Firestore doc read). */
export const getProductFromFirestore = cache(
  async (id: string): Promise<Product | null> => {
    const [fsProduct, rate] = await Promise.all([
      fetchProductById(id),
      fetchRate(),
    ]);
    if (!fsProduct) return null;
    return mapProduct(fsProduct, rate);
  }
);

/**
 * Fetches products from Firestore and converts to the Product type
 * used by frontend components (price in UGX).
 *
 * Wrapped in React cache() so multiple calls within a single render
 * (or request) reuse the same Firestore query instead of refetching.
 */
export const getProductsFromFirestore = cache(async (): Promise<Product[]> => {
  const [firestoreProducts, rate] = await Promise.all([
    fetchProducts(),
    fetchRate(),
  ]);

  return firestoreProducts.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.shortDescription || p.description || "",
    category: p.category,
    categoryId: p.categoryId,
    subcategorySlugs: p.subcategorySlugs,
    price: Math.round(p.priceUsd * rate),
    priceUsd: p.priceUsd,
    oldPrice: undefined,
    rating: 4.5,
    reviews: "0 Reviews",
    image: p.image ?? "/placeholder-product.svg",
    gallery: p.images && p.images.length > 0 ? p.images : undefined,
    stock: p.stock,
    status: p.status,
    brand: p.brand,
    overview: p.description,
    specs: p.specifications
      ? Object.entries(p.specifications).map(([spec, details]) => ({
          spec,
          details,
          moreInfo: "",
          remarks: "",
        }))
      : undefined,
  }));
});
