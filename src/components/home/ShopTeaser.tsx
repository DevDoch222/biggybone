import { getProducts } from "@/lib/shop";
import { SectionHeading } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { ProductCard } from "@/components/shop/ProductCard";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/motion";

/** Featured products on the home page. Renders nothing until the shop has stock. */
export async function ShopTeaser() {
  const products = (await getProducts()).filter((p) => p.stock > 0);
  const picks = [...products.filter((p) => p.featured), ...products.filter((p) => !p.featured)].slice(0, 4);
  if (picks.length === 0) return null;

  return (
    <section className="container-x pb-16 sm:pb-24">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <Reveal>
          <SectionHeading align="left" badge="The pet shop" title="Treats, toys & take-home comforts" sub="Treats, toys and accessories, delivered across Lagos. Pay on delivery." />
        </Reveal>
        <Reveal delay={0.1}>
          <ButtonLink href="/shop" variant="outline" arrow>Shop all</ButtonLink>
        </Reveal>
      </div>
      <Stagger className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {picks.map((p) => (
          <StaggerItem key={p.id} className="h-full">
            <ProductCard p={p} />
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
