"use client";

import { useMemo, useSyncExternalStore } from "react";

export type SavedBooking = {
  ref: string;
  createdAt: string;
  /** e.g. "2 × Medium dog (own food)". Older bookings only have suiteName. */
  label?: string;
  suiteName?: string;
  service?: "boarding" | "daycare";
  suiteId?: string | null;
  checkIn: string;
  checkOut: string;
  pets: number;
  petName: string;
  species: string;
  ownerName: string;
  email: string;
  total: number;
  deposit?: number;
  discount?: number;
  extras?: string[];
  phone?: string;
  breed?: string;
  notes?: string;
  status: "pending" | "confirmed" | "cancelled";
};

const KEY = "biggybone:bookings";
const EVENT = "biggybone:bookings-change";

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

function write(list: SavedBooking[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event(EVENT));
}

function parse(raw: string): SavedBooking[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** Bookings persisted in localStorage, kept in sync across components and tabs. */
export function useBookings() {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const bookings = useMemo(() => parse(raw), [raw]);
  return {
    bookings,
    add: (b: SavedBooking) => write([b, ...parse(read())]),
    cancel: (ref: string) =>
      write(parse(read()).map((b) => (b.ref === ref ? { ...b, status: "cancelled" as const } : b))),
    remove: (ref: string) => write(parse(read()).filter((b) => b.ref !== ref)),
  };
}
