"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Activity, CalendarDays, ExternalLink, Inbox, LayoutDashboard, LogOut, Mail, Menu, Package, ShoppingCart, Star, Users, X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { signOut } from "@/app/admin/actions";
import type { Staff } from "@/lib/auth";

export type NavCounts = { bookings: number; orders: number; lowStock: number; messages: number };

export function Sidebar({ staff, counts }: { staff: Staff; counts: NavCounts }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => () => setOpen(false), []);

  const items = [
    { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
    { href: "/admin/bookings", label: "Bookings", Icon: CalendarDays, count: counts.bookings },
    { href: "/admin/orders", label: "Shop orders", Icon: ShoppingCart, count: counts.orders },
    { href: "/admin/products", label: "Inventory", Icon: Package, count: counts.lowStock, alert: true },
    { href: "/admin/messages", label: "Messages", Icon: Inbox, count: counts.messages },
    { href: "/admin/reviews", label: "Reviews", Icon: Star },
    { href: "/admin/subscribers", label: "Subscribers", Icon: Mail },
    ...(staff.role === "owner"
      ? [
          { href: "/admin/staff", label: "Staff", Icon: Users },
          { href: "/admin/activity", label: "Activity log", Icon: Activity },
        ]
      : []),
  ];
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = (
    <nav className="flex h-full flex-col">
      <Link href="/admin" onNavigate={() => setOpen(false)} className="flex items-center gap-2.5 px-3">
        <Image src="/logo.jpeg" alt="" width={36} height={36} className="size-9 rounded-xl object-cover" />
        <span className="leading-none">
          <span className="block text-[15px] font-bold">BiggyBone</span>
          <span className="text-[11px] font-medium text-white/50">Admin</span>
        </span>
      </Link>
      <ul className="mt-8 space-y-1">
        {items.map(({ href, label, Icon, count, alert }) => (
          <li key={href}>
            <Link
              href={href}
              onNavigate={() => setOpen(false)}
              className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active(href) ? "text-ink" : "text-white/65 hover:bg-white/5 hover:text-white"
              }`}
            >
              {active(href) && <motion.span layoutId="admin-nav" className="absolute inset-0 rounded-xl bg-white" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
              <Icon className="relative size-[18px]" />
              <span className="relative flex-1">{label}</span>
              {!!count && (
                <span className={`relative rounded-full px-2 py-0.5 text-[10px] font-bold ${alert ? "bg-amber-400 text-ink" : "bg-brand text-white"}`}>{count}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-auto space-y-1 border-t border-white/10 pt-4">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-white/65 hover:bg-white/5 hover:text-white">
          <ExternalLink className="size-[18px]" /> View website
        </Link>
        <div className="flex items-center gap-3 px-3 py-2">
          <span className="grid size-9 place-items-center rounded-full bg-white/10 text-sm font-bold">{staff.name.charAt(0).toUpperCase()}</span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-sm font-semibold">{staff.name}</span>
            <span className="text-xs capitalize text-white/50">{staff.role}</span>
          </span>
          <form action={signOut}>
            <button className="grid size-9 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white" aria-label="Sign out" title="Sign out">
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
      </div>
    </nav>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-ink p-4 text-white lg:block">{nav}</aside>

      <header className="sticky top-0 z-40 flex h-14 items-center justify-between bg-ink px-4 text-white lg:hidden">
        <Link href="/admin" className="flex items-center gap-2 font-bold">
          <Image src="/logo.jpeg" alt="" width={28} height={28} className="size-7 rounded-lg object-cover" /> Admin
        </Link>
        <button onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-full hover:bg-white/10" aria-label="Open menu">
          <Menu className="size-5" />
        </button>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 bg-black/40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.aside
              className="h-full w-72 bg-ink p-4 text-white"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button onClick={() => setOpen(false)} className="absolute right-3 top-3 grid size-9 place-items-center rounded-full hover:bg-white/10" aria-label="Close menu">
                <X className="size-5" />
              </button>
              {nav}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
