import { cache } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db, fetchProductById } from "./firestore";

export type LeasingProduct = {
  id: string;
  name: string;
  description: string;
  image: string;
  category: string;
};

/** Read only the products chosen for the public leasing row. */
export const getLeasingProducts = cache(async (): Promise<LeasingProduct[]> => {
  const config = await getDoc(doc(db, "config", "leasing"));
  const ids = Array.isArray(config.data()?.productIds)
    ? config.data()!.productIds.filter((id: unknown): id is string => typeof id === "string").slice(0, 12)
    : [];
  const products = await Promise.all(ids.map(fetchProductById));
  return products
    .filter(product => product && product.status !== "draft")
    .map(product => ({
      id: product!.id,
      name: product!.name,
      description: product!.shortDescription || product!.description || "",
      image: product!.image || product!.images?.[0] || "/placeholder-product.svg",
      category: product!.category || "",
    }));
});
