import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { navLinks, services, site } from "@/lib/data";
import { Logo } from "@/components/ui/Logo";
import { NewsletterForm } from "./NewsletterForm";
import { Year } from "@/components/ui/Year";

export function Footer() {
  return (
    <footer className="container-x pb-4 pt-16 sm:pb-6 sm:pt-24">
      <div className="relative overflow-hidden rounded-[2rem] bg-ink px-5 pb-8 pt-12 text-white sm:px-12 sm:pt-14">
        <div className="relative z-10 grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="max-w-sm">
            <Logo light />
            <p className="mt-5 text-sm leading-relaxed text-white/60">
              Love. Care. Trust. A safe, loving home away from home for dogs, cats, rabbits and hamsters.
            </p>
            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold">Get tail-wagging news & offers</p>
              <NewsletterForm />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/60">
              {[...navLinks, { href: "/faq", label: "FAQ" }, { href: "/bookings", label: "My Bookings" }].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition hover:text-white">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Services</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/60">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className="transition hover:text-white">{s.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Visit us</h3>
            <ul className="mt-4 space-y-3 text-sm text-white/60">
              <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-white" />{site.address}</li>
              <li><a href={site.phoneHref} className="flex gap-3 hover:text-white"><Phone className="mt-0.5 size-4 shrink-0 text-white" />{site.phone}</a></li>
              <li><a href={`mailto:${site.email}`} className="flex gap-3 hover:text-white"><Mail className="mt-0.5 size-4 shrink-0 text-white" />{site.email}</a></li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-white" />
                <span className="space-y-1">
                  {site.hours.map((h) => (
                    <span key={h.day} className="block">{h.day}: {h.time}</span>
                  ))}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <p
          aria-hidden
          className="pointer-events-none relative z-0 mt-12 select-none text-center text-[18vw] font-extrabold leading-none tracking-tighter text-white/[0.06] lg:text-[13rem]"
        >
          biggybone
        </p>

        <div className="relative z-10 mt-4 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-xs text-white/50 sm:flex-row sm:text-left">
          <p>© <Year /> {site.name}. All rights reserved.</p>
          <p>Made with 🦴 for good boys & girls by <span className="font-semibold text-white/80">Dev Doch</span>.</p>
        </div>
      </div>
    </footer>
  );
}
