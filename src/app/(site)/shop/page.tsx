import type { Metadata } from "next";
import { Suspense } from "react";
import { PawPrint, ShieldCheck, Truck, Wallet } from "lucide-react";
import { shopConfig } from "@/lib/data";
import { img } from "@/lib/images";
import { currency } from "@/lib/pricing";
import { getProducts } from "@/lib/shop";
import { PageHero } from "@/components/ui/PageHero";
import { ShopGrid } from "@/components/shop/ShopGrid";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { Stagger, StaggerItem } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "Pet Shop",
  description: "Shop pet food, treats, toys, beds, collars, harnesses and grooming tools. Lagos delivery and pay on delivery.",
};

const perks = [
  { Icon: Truck, title: "Lagos delivery", text: `Free over ${currency(shopConfig.freeDeliveryFrom)}` },
  { Icon: Wallet, title: "Pay on delivery", text: "Cash or bank transfer" },
  { Icon: ShieldCheck, title: "Check, then pay", text: "Pay when your order arrives" },
  { Icon: PawPrint, title: "Free pickup", text: "At Ikosi-Ketu" },
];

async function Catalog() {
  const products = await getProducts();
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-[2rem] bg-white px-6 py-16 text-center">
        <PawPrint className="size-10 text-brand" />
        <h2 className="mt-4 text-xl font-semibold">The shop is restocking</h2>
        <p className="mt-1 max-w-sm text-muted">Tell us what you need and we&apos;ll sort it out on WhatsApp.</p>
        <WhatsAppButton className="mt-6" text="Hi BiggyBone! I'd like to buy some pet accessories. What do you have in stock?">
          Ask on WhatsApp
        </WhatsAppButton>
      </div>
    );
  }
  return <ShopGrid products={products} categories={shopConfig.categories} />;
}

function CatalogSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-busy="true">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="aspect-[3/4] animate-pulse rounded-[1.5rem] bg-white" />
      ))}
    </div>
  );
}

export default function ShopPage() {
  return (
    <>
      <PageHero
        word="shop"
        title="Pet essentials, delivered"
        sub="Treats, toys, beds and walking gear, delivered across Lagos. Pay on delivery."
        image={img.goldenPuppy}
        crumb={[{ label: "Shop" }]}
      />
      <section className="container-x pt-10">
        <Stagger className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {perks.map(({ Icon, title, text }) => (
            <StaggerItem key={title}>
              <div className="flex h-full items-center gap-3 rounded-2xl bg-white p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"><Icon className="size-5" /></span>
                <span className="leading-tight">
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="text-xs text-muted">{text}</span>
                </span>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
      <section className="container-x py-12 sm:py-16">
        <Suspense fallback={<CatalogSkeleton />}>
          <Catalog />
        </Suspense>
      </section>
    </>
  );
}
