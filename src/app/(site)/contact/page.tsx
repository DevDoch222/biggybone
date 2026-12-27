import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/lib/data";
import { img } from "@/lib/images";
import { PageHero } from "@/components/ui/PageHero";
import { ContactForm } from "@/components/ContactForm";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with BiggyBone PetHub to book a tour, a meet & greet, or ask anything.",
};

export default function ContactPage() {
  const cards = [
    { Icon: Phone, label: "Call us", value: site.phone, href: site.phoneHref },
    { Icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` },
    { Icon: MapPin, label: "Visit", value: site.address, href: `https://maps.google.com/?q=${encodeURIComponent(site.address)}` },
  ];
  return (
    <>
      <PageHero
        word="hello"
        title="Let's talk pets"
        sub="Questions, visits or bookings: send us a message, call or WhatsApp us."
        image={img.dogStreet}
        crumb={[{ label: "Contact" }]}
      />
      <section className="container-x grid gap-6 py-14 sm:py-20 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-4">
          <Stagger className="space-y-4">
            {cards.map(({ Icon, label, value, href }) => (
              <StaggerItem key={label}>
                <a href={href} target={label === "Visit" ? "_blank" : undefined} rel="noreferrer" className="group flex items-center gap-4 rounded-2xl bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
                  <span className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
                    <Icon className="size-5" />
                  </span>
                  <span>
                    <span className="block text-xs text-muted">{label}</span>
                    <span className="font-semibold">{value}</span>
                  </span>
                </a>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal delay={0.2}>
            <div className="rounded-2xl bg-ink p-6 text-white">
              <p className="flex items-center gap-2 font-semibold"><Clock className="size-4" /> Drop-off & pickup hours</p>
              <ul className="mt-4 space-y-2 text-sm">
                {site.hours.map((h) => (
                  <li key={h.day} className="flex justify-between border-b border-white/10 pb-2 last:border-0">
                    <span className="text-white/60">{h.day}</span>
                    <span>{h.time}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-white/50">Carers are on-site 24/7 for overnight guests.</p>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <ContactForm />
        </Reveal>
      </section>
    </>
  );
}
