import { BadgeCheck, Camera, Clock, Heart, ShieldCheck, Sparkles } from "lucide-react";
import { trustBadges } from "@/lib/data";

const icons = [ShieldCheck, BadgeCheck, Clock, Sparkles, Camera, Heart];

export function TrustRow() {
  const items = trustBadges.map((b, i) => ({ ...b, Icon: icons[i] }));
  return (
    <section aria-label="Our certifications" className="relative overflow-hidden py-4 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
      <div className="flex w-max animate-marquee gap-14 hover:[animation-play-state:paused]">
        {[...items, ...items].map((b, i) => (
          <div key={i} aria-hidden={i >= items.length} className="flex items-center gap-2.5 text-brand">
            <span className="grid size-10 place-items-center rounded-full border-2 border-brand/80">
              <b.Icon className="size-5" />
            </span>
            <span className="leading-none">
              <span className="block text-sm font-extrabold uppercase tracking-tight">{b.name}</span>
              <span className="text-[10px] font-medium uppercase tracking-widest text-brand/60">{b.sub}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
