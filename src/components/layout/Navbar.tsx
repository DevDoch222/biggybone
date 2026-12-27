"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarHeart, Menu, Phone, Search, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";
import { navLinks, site } from "@/lib/data";
import { useBookings } from "@/lib/bookings-store";
import { onOpenCart, useCart } from "@/lib/cart-store";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { Logo } from "@/components/ui/Logo";
import { buttonClass } from "@/components/ui/Button";
import { SearchModal } from "./SearchModal";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const { bookings } = useBookings();
  const { count: cartCount } = useCart();
  const activeCount = bookings.filter((b) => b.status !== "cancelled").length;

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Cmd/Ctrl + K opens search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => onOpenCart(() => setCartOpen(true)), []);

  // Transient UI should never survive a hidden (Activity) route.
  useLayoutEffect(() => () => {
    setMenuOpen(false);
    setSearchOpen(false);
    setCartOpen(false);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen || searchOpen || cartOpen ? "hidden" : "";
  }, [menuOpen, searchOpen, cartOpen]);

  const close = () => setMenuOpen(false);

  return (
    <>
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled ? "bg-cream/80 shadow-[0_1px_0_rgba(0,0,0,0.05)] backdrop-blur-xl" : "bg-transparent"
        }`}
      >
        <nav className="container-x flex h-[72px] items-center justify-between gap-2 sm:gap-4">
          <Logo />

          <ul className="hidden items-center gap-1 rounded-full border border-black/5 bg-white/60 p-1 lg:flex">
            {navLinks.map((l) => (
              <li key={l.href} className="relative">
                {isActive(l.href) && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full border border-black/10 bg-white shadow-sm"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <Link
                  href={l.href}
                  className={`relative z-10 block rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
                    isActive(l.href) ? "text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
            <button
              onClick={() => setSearchOpen(true)}
              className="grid size-10 place-items-center rounded-full text-ink transition hover:bg-white"
              aria-label="Search (Ctrl+K)"
              title="Search (Ctrl+K)"
            >
              <Search className="size-[18px]" />
            </button>
            <Link
              href="/bookings"
              className="relative grid size-10 place-items-center rounded-full text-ink transition hover:bg-white"
              aria-label={`My bookings (${activeCount})`}
              title="My bookings"
            >
              <CalendarHeart className="size-[18px]" />
              <AnimatePresence>
                {activeCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-brand text-[9px] font-bold text-white"
                  >
                    {activeCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
            <button
              onClick={() => setCartOpen(true)}
              className="relative grid size-10 place-items-center rounded-full text-ink transition hover:bg-white"
              aria-label={`Cart (${cartCount} items)`}
              title="Cart"
            >
              <ShoppingBag className="size-[18px]" />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[9px] font-bold text-white"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <Link href="/book" className={buttonClass("brand", "ml-1 whitespace-nowrap max-lg:hidden")}>
              Book a Stay
            </Link>
            <button
              onClick={() => setMenuOpen(true)}
              className="grid size-10 place-items-center rounded-full text-ink transition hover:bg-white lg:hidden"
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <Menu className="size-5" />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-[55] bg-ink/40 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          >
            <motion.aside
              className="absolute right-0 top-0 flex h-full w-[85%] max-w-sm flex-col bg-cream p-6"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <Logo />
                <button onClick={close} className="grid size-10 place-items-center rounded-full bg-white" aria-label="Close menu">
                  <X className="size-5" />
                </button>
              </div>
              <motion.ul
                className="mt-10 flex flex-col gap-1"
                initial="hidden"
                animate="show"
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } }}
              >
                {[...navLinks, { href: "/bookings", label: "My Bookings" }, { href: "/faq", label: "FAQ" }].map((l) => (
                  <motion.li key={l.href} variants={{ hidden: { opacity: 0, x: 24 }, show: { opacity: 1, x: 0 } }}>
                    <Link
                      href={l.href}
                      onNavigate={close}
                      className={`block rounded-2xl px-4 py-3 text-2xl font-semibold tracking-tight transition ${
                        isActive(l.href) ? "bg-white text-brand" : "text-ink hover:bg-white/70"
                      }`}
                    >
                      {l.label}
                    </Link>
                  </motion.li>
                ))}
              </motion.ul>
              <div className="mt-auto flex flex-col gap-3">
                <Link href="/book" onNavigate={close} className={buttonClass("brand", "w-full py-3")}>
                  Book a Stay
                </Link>
                <a href={site.phoneHref} className={buttonClass("outline", "w-full py-3")}>
                  <Phone className="size-4" /> {site.phone}
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
