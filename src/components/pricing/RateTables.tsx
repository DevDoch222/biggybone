import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { rates, speciesInfo, type RateClass } from "@/lib/rates";
import { currency } from "@/lib/pricing";
import { Reveal } from "@/components/ui/motion";

const dogs = rates.filter((r) => r.species === "dog");
const others = rates.filter((r) => r.species !== "dog");

function Price({ value, strong }: { value: number; strong?: boolean }) {
  return <span className={strong ? "font-bold text-brand" : "font-semibold"}>{currency(value)}</span>;
}

function Row({ r, showDetail }: { r: RateClass; showDetail: boolean }) {
  return (
    <tr className="group border-b border-black/5 last:border-0 transition hover:bg-cream/70">
      <td className="py-3.5 pl-5 pr-2 sm:pl-6">
        <Link href={`/book?pet=${r.id}`} className="flex items-center gap-1 font-semibold group-hover:text-brand">
          {r.name}
          <ArrowUpRight className="size-3.5 opacity-0 transition group-hover:opacity-100" aria-hidden />
        </Link>
        {showDetail && <span className="text-xs text-muted sm:hidden">{r.detail}</span>}
      </td>
      {showDetail && <td className="hidden px-2 py-3.5 text-muted sm:table-cell">{r.detail}</td>}
      <td className="px-2 py-3.5 text-right"><Price value={r.ours} strong /></td>
      <td className="py-3.5 pl-2 pr-5 text-right sm:pr-6"><Price value={r.own} /></td>
    </tr>
  );
}

function Table({ title, image, list, showDetail }: { title: string; image: string; list: RateClass[]; showDetail: boolean }) {
  return (
    <div className="h-full overflow-hidden rounded-[1.75rem] bg-white">
      <div className="flex items-center gap-3 border-b border-black/5 p-5 sm:px-6">
        <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-sand">
          <Image src={image} alt="" fill sizes="44px" className="object-cover" />
        </span>
        <div>
          <h3 className="font-semibold">{title}</h3>
          <p className="text-xs text-muted">Per pet / 24 hours</p>
        </div>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-black/5 text-[11px] uppercase tracking-wider text-muted">
            <th className="py-3 pl-5 pr-2 text-left font-medium sm:pl-6">{showDetail ? "Category" : "Pet"}</th>
            {showDetail && <th className="hidden px-2 py-3 text-left font-medium sm:table-cell">Weight</th>}
            <th className="px-2 py-3 text-right font-medium">With our food</th>
            <th className="py-3 pl-2 pr-5 text-right font-medium sm:pr-6">With your own</th>
          </tr>
        </thead>
        <tbody>
          {list.map((r) => <Row key={r.id} r={r} showDetail={showDetail} />)}
        </tbody>
      </table>
    </div>
  );
}

/** Dog rates + cats/rabbits/hamsters, as on the BiggyBone price list. */
export function RateTables() {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
      <Reveal className="h-full">
        <Table title="Dog boarding" image={speciesInfo.dog.image} list={dogs} showDetail />
      </Reveal>
      <Reveal delay={0.1} className="h-full">
        <Table title="Cats, rabbits & hamsters" image={speciesInfo.cat.image} list={others} showDetail={false} />
      </Reveal>
    </div>
  );
}
