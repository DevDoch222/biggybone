import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · BiggyBone Admin" },
  robots: { index: false, follow: false },
};

// Every admin screen depends on the signed-in session.
export const instant = false;

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-full bg-[#f3f1ee]">{children}</div>;
}
