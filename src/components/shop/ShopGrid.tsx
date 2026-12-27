"use client";

import { AnimatePresence, motion } from "framer-motion";
import { PackageOpen, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

type Sort = "featured" | "price-asc" | "price-desc" | "name";

export function ShopGrid({ products, categories }: { products: Product[]; categories: string[] }) {
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("featured");

  const available = useMemo(() => ["All", ...categories.filter((c) => products.some((p) => p.category === c))], [categories, products]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const out = products.filter(
      (p) => (cat === "All" || p.category === cat) && (!term || p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term)),
    );
    const inStockFirst = (a: Product, b: Product) => Number(b.stock > 0) - Number(a.stock > 0);
    return out.sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "name") return a.name.localeCompare(b.name);
      return inStockFirst(a, b) || Number(b.featured) - Number(a.featured);
    });
  }, [products, cat, q, sort]);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label="Filter by category">
          {available.map((c) => (
            <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className="relative shrink-0 rounded-full px-4 py-2 text-sm font-medium">
              {cat === c && <motion.span layoutId="shop-cat" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <span className={`relative z-10 ${cat === c ? "text-white" : "text-muted hover:text-ink"}`}>{c}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <label className="relative flex-1 lg:w-60">
            <span className="sr-only">Search products</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className="input rounded-full py-2.5 pl-10" />
          </label>
          <label>
            <span className="sr-only">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="input rounded-full py-2.5">
              <option value="featured">Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-[1.5rem] bg-white px-6 py-16 text-center">
          <PackageOpen className="size-10 text-muted" />
          <p className="mt-3 font-semibold">No products match</p>
          <p className="text-sm text-muted">Try another category or search term.</p>
        </div>
      ) : (
        <motion.ul layout className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {list.map((p) => (
              <motion.li key={p.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }}>
                <ProductCard p={p} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
