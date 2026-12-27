import Link from "next/link";
import { navLinks } from "@/lib/data";
import { Logo } from "@/components/ui/Logo";

/** Static stand-in shown while the interactive navbar streams in (same size, so nothing shifts). */
export function NavbarFallback() {
  return (
    <header className="sticky top-0 z-50">
      <nav className="container-x flex h-[72px] items-center justify-between gap-2 sm:gap-4">
        <Logo />
        <ul className="hidden items-center gap-1 rounded-full border border-black/5 bg-white/60 p-1 lg:flex">
          {navLinks.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="block rounded-full px-4 py-1.5 text-[13px] font-medium text-muted">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="h-10 w-28" aria-hidden />
      </nav>
    </header>
  );
}
