import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { ProductForm } from "@/components/admin/ProductForm";
import { Skeleton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Add product" };

async function NewProduct() {
  await requireStaff();
  return <ProductForm canDelete={false} />;
}

export default function NewProductPage() {
  return (
    <>
      <Link href="/admin/products" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft className="size-4" /> Inventory</Link>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight sm:text-3xl">Add product</h1>
      <Suspense fallback={<Skeleton rows={4} />}><NewProduct /></Suspense>
    </>
  );
}
