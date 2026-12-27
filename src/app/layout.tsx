import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "BiggyBone PetHub | Pet Boarding & Care in Lagos",
    template: "%s | BiggyBone PetHub",
  },
  description:
    "BiggyBone PetHub in Ikosi-Ketu, Lagos: safe, loving boarding for dogs, cats, rabbits and hamsters, plus grooming, health care, nutrition, training, mating and pick up & drop off. 24/7 supervision and regular photo/video updates.",
  // Phone numbers are already proper tel: links. Stop browsers from auto-linking the
  // rest, which rewrites the HTML before React loads and causes hydration warnings.
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#f6f4f1" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${jakarta.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
