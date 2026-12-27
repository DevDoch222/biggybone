"use client";

import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { deleteProduct, saveProduct, type ActionResult } from "@/app/admin/actions";
import { shopConfig } from "@/lib/data";
import type { Product } from "@/lib/types";

export function ProductForm({ product, canDelete }: { product?: Product; canDelete: boolean }) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(saveProduct, null);
  const [preview, setPreview] = useState<string | null>(product?.image_url ?? null);
  const [deleting, startDelete] = useTransition();
  const [deleteError, setDeleteError] = useState("");

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {product && <input type="hidden" name="id" value={product.id} />}
      <input type="hidden" name="image_url" value={product?.image_url ?? ""} />

      <div className="space-y-5 rounded-2xl border border-black/5 bg-white p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium">Product name</span>
            <input name="name" required defaultValue={product?.name} className="input" placeholder="e.g. No-Pull Harness" />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">Category</span>
            <select name="category" defaultValue={product?.category ?? shopConfig.categories[0]} className="input">
              {shopConfig.categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">URL name <span className="text-muted">(optional)</span></span>
            <input name="slug" defaultValue={product?.slug} className="input" placeholder="auto from name" />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">Price (₦)</span>
            <input name="price" required inputMode="numeric" defaultValue={product?.price} className="input" placeholder="14000" />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">Was price (₦) <span className="text-muted">for sales</span></span>
            <input name="compare_at_price" inputMode="numeric" defaultValue={product?.compare_at_price ?? ""} className="input" placeholder="optional" />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">In stock</span>
            <input name="stock" required inputMode="numeric" defaultValue={product?.stock ?? 0} className="input" />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">Low-stock alert at</span>
            <input name="low_stock_at" required inputMode="numeric" defaultValue={product?.low_stock_at ?? 5} className="input" />
          </label>
          <label className="sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium">Description</span>
            <textarea name="description" rows={4} defaultValue={product?.description} className="input resize-y" placeholder="What it is, sizes, materials, why pets love it…" />
          </label>
        </div>
        <div className="flex flex-wrap gap-6 border-t border-black/5 pt-5 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={product?.active ?? true} className="size-4 accent-[var(--color-brand)]" /> Visible in shop</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={product?.featured ?? false} className="size-4 accent-[var(--color-brand)]" /> Featured on home page</label>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl border border-black/5 bg-white p-5">
          <p className="mb-3 text-sm font-medium">Photo</p>
          <label className="group relative grid aspect-square cursor-pointer place-items-center overflow-hidden rounded-xl border-2 border-dashed border-black/10 bg-cream hover:border-brand/40">
            {preview ? (
              <Image src={preview} alt="" fill sizes="320px" className="object-cover" unoptimized={preview.startsWith("blob:")} />
            ) : (
              <span className="flex flex-col items-center gap-2 text-sm text-muted"><ImagePlus className="size-8" /> Upload photo</span>
            )}
            <span className="absolute inset-x-3 bottom-3 rounded-full bg-white/90 py-1.5 text-center text-xs font-semibold opacity-0 transition group-hover:opacity-100">Change photo</span>
            <input
              type="file"
              name="image"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setPreview(URL.createObjectURL(f));
              }}
            />
          </label>
          <p className="mt-2 text-xs text-muted">JPG, PNG or WebP, under 5 MB. Square photos look best.</p>
        </div>

        {state && !state.ok && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}

        <button disabled={pending} className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
          {pending && <Loader2 className="size-4 animate-spin" />} {product ? "Save changes" : "Add product"}
        </button>
        <Link href="/admin/products" className="block text-center text-sm font-medium text-muted hover:text-ink">Cancel</Link>

        {product && canDelete && (
          <div className="border-t border-black/5 pt-4">
            <button
              type="button"
              disabled={deleting}
              onClick={() => {
                if (!confirm(`Delete "${product.name}" permanently? Past orders keep their copy of the item. To just stop selling it, untick "Visible in shop" instead.`)) return;
                startDelete(async () => {
                  const r = await deleteProduct(product.id);
                  if (r && !r.ok) setDeleteError(r.error);
                });
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              {deleting ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />} Delete product
            </button>
            {deleteError && <p className="mt-2 text-xs text-red-600">{deleteError}</p>}
          </div>
        )}
      </div>
    </form>
  );
}
