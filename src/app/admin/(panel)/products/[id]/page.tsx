import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { getServiceClient } from "@/lib/supabase/service";
import type { Product } from "@/lib/types";
import { ProductForm } from "@/components/admin/ProductForm";
import { Skeleton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Edit product" };

async function EditProduct({ id }: { id: string }) {
  const staff = await requireStaff();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await getServiceClient().from("products").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const p = data as Product;
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{p.name}</h1>
        {p.active && (
          <Link href={`/shop/${p.slug}`} target="_blank" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline">
            View in shop <ExternalLink className="size-3.5" />
          </Link>
        )}
      </div>
      <ProductForm product={p} canDelete={staff.role === "owner"} />
    </>
  );
}

export default function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  return (
    <>
      <Link href="/admin/products" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft className="size-4" /> Inventory</Link>
      <Suspense fallback={<Skeleton rows={4} />}>{params.then(({ id }) => <EditProduct id={id} />)}</Suspense>
    </>
  );
}
