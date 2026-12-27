import type { Metadata } from "next";
import { BookingsList } from "@/components/booking/BookingsList";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "My Bookings", description: "View and manage your BiggyBone PetHub bookings." };

export default function BookingsPage() {
  return (
    <section className="container-x mx-auto max-w-4xl pb-10 pt-8">
      <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge>Your stays</Badge>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight">My bookings</h1>
          <p className="mt-2 text-muted">Bookings made on this device. Need a change? Cancel here or call us.</p>
        </div>
        <ButtonLink href="/book" arrow>New booking</ButtonLink>
      </div>
      <BookingsList />
    </section>
  );
}
