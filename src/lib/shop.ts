import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getPublicClient } from "./supabase/public";
import type { Product } from "./types";

/**
 * Active products, cached on the server and tagged "products".
 * Admin edits call updateTag("products"); orders call revalidateTag("products").
 * Stock shown here can lag a few seconds; the order API re-checks it atomically.
 */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");

  const db = getPublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("products")
    .select("*")
    .eq("active", true)
    .order("featured", { ascending: false })
    .order("name");
  if (error) {
    console.error("getProducts failed:", error.message);
    return [];
  }
  return data as Product[];
}

export async function getProduct(slug: string) {
  return (await getProducts()).find((p) => p.slug === slug) ?? null;
}
