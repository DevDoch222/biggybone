import { Suspense } from "react";
import { Navbar } from "./Navbar";
import { NavbarFallback } from "./NavbarFallback";
import { Footer } from "./Footer";

/** Public-site frame: skip link, navbar, main, footer. */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>
      <main id="main" className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
