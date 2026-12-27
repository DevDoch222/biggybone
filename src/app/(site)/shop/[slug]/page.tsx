import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight, ShieldCheck, Truck, Wallet } from "lucide-react";
import { shopConfig } from "@/lib/data";
import { currency } from "@/lib/pricing";
import { getProduct, getProducts } from "@/lib/shop";
import { AddToCartButton } from "@/components/shop/AddToCart";
import { ProductCard, StockBadge } from "@/components/shop/ProductCard";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { SectionHeading } from "@/components/ui/Badge";
import { Reveal } from "@/components/ui/motion";

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return p ? { title: p.name, description: p.description } : { title: "Product not found" };
}

async function ProductView({ slug }: { slug: string }) {
  const p = await getProduct(slug);
  if (!p) notFound();
  const related = (await getProducts()).filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const sale = p.compare_at_price && p.compare_at_price > p.price;

  return (
    <>
      <section className="container-x pt-6">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1 text-xs text-muted">
          <Link href="/" className="hover:text-ink">Home</Link>
          <ChevronRight className="size-3" />
          <Link href="/shop" className="hover:text-ink">Shop</Link>
          <ChevronRight className="size-3" />
          <span className="truncate text-ink">{p.name}</span>
        </nav>
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
          <Reveal className="relative aspect-square overflow-hidden rounded-[2rem] bg-sand">
            {p.image_url && <Image src={p.image_url} alt={p.name} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />}
            <div className="absolute left-4 top-4 flex gap-2">
              {sale && <span className="rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">Sale</span>}
              <StockBadge p={p} className="text-xs" />
            </div>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">{p.category}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{p.name}</h1>
            <p className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-bold">{currency(p.price)}</span>
              {sale && <span className="text-lg text-muted line-through">{currency(p.compare_at_price!)}</span>}
            </p>
            <p className="mt-5 leading-relaxed text-ink/75">{p.description}</p>
            <p className={`mt-5 text-sm font-medium ${p.stock > 0 ? "text-emerald-700" : "text-red-600"}`}>
              {p.stock > 0 ? `In stock · ${p.stock} available` : "Sold out. Ask us on WhatsApp about restock dates."}
            </p>
            <div className="mt-6">
              <AddToCartButton product={p} />
            </div>
            <WhatsAppButton
              className="mt-3"
              text={`Hi BiggyBone! I'm interested in the ${p.name} (${currency(p.price)}). Is it available?`}
            >
              Ask about this on WhatsApp
            </WhatsAppButton>
            <ul className="mt-8 grid gap-3 rounded-2xl bg-white p-5 text-sm sm:grid-cols-3">
              <li className="flex items-center gap-2"><Truck className="size-4 text-brand" /> Lagos delivery</li>
              <li className="flex items-center gap-2"><Wallet className="size-4 text-brand" /> Pay on delivery</li>
              <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-brand" /> Groomer approved</li>
            </ul>
            <p className="mt-3 text-xs text-muted">
              Delivery {currency(shopConfig.deliveryFee)} · free on orders over {currency(shopConfig.freeDeliveryFrom)}. {shopConfig.pickupNote}
            </p>
          </Reveal>
        </div>
      </section>

      {related.length > 0 && (
        <section className="container-x pt-16 sm:pt-24">
          <Reveal>
            <SectionHeading badge="You might also like" title={`More ${p.category.toLowerCase()}`} />
          </Reveal>
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {related.map((r) => (
              <li key={r.id}><ProductCard p={r} /></li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export default function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="container-x grid gap-8 pt-14 lg:grid-cols-2" aria-busy="true">
          <div className="aspect-square animate-pulse rounded-[2rem] bg-white" />
          <div className="h-96 animate-pulse rounded-[2rem] bg-white" />
        </div>
      }
    >
      {params.then(({ slug }) => <ProductView slug={slug} />)}
    </Suspense>
  );
}
