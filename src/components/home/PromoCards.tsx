import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { img } from "@/lib/images";
import { Stagger, StaggerItem } from "@/components/ui/motion";

const promos = [
  { word: "ride", title: "Pick Up & Drop Off", text: "Safe, reliable transport to and from the hub.", image: img.goldenRetriever, href: "/services/pick-up-drop-off", bg: "bg-[#c9d4de]" },
  { word: "fresh", title: "Grooming", text: "Clean, fresh & stylish, on its own or after a stay.", image: img.samoyed, href: "/services/grooming", bg: "bg-[#d9d3cc]" },
];

export function PromoCards() {
  return (
    <section className="container-x pt-16">
      <Stagger className="grid gap-4 md:grid-cols-2" stagger={0.15}>
        {promos.map((p) => (
          <StaggerItem key={p.title}>
            <Link href={p.href} className={`group relative block aspect-[4/5] overflow-hidden sm:aspect-[4/3.4] rounded-[1.75rem] ${p.bg}`}>
              <Image
                src={p.image}
                alt={p.title}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition duration-[1.2s] ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10" />
              <p aria-hidden className="pointer-events-none absolute left-5 top-0 select-none text-[7rem] font-extrabold leading-none tracking-tighter text-white/55 mix-blend-overlay sm:text-[9rem]">
                {p.word}
              </p>
              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4">
                <div className="max-w-[16rem] rounded-2xl bg-white/25 p-3 sm:p-4 text-white ring-1 ring-white/30 backdrop-blur-md transition duration-500 group-hover:bg-white/35">
                  <h3 className="text-base font-semibold leading-tight sm:text-lg">{p.title}</h3>
                  <p className="mt-1 text-xs text-white/85">{p.text}</p>
                </div>
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white sm:size-14 text-ink transition duration-500 group-hover:rotate-45 group-hover:bg-brand group-hover:text-white">
                  <ArrowUpRight className="size-6" />
                </span>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
