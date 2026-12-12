import React, { Suspense } from "react";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* Navbar lit l'URL (usePathname) : avec cacheComponents, elle doit être
          sous Suspense pour que les routes dynamiques ([id], [slug]) se prérendent. */}
      <Suspense
        fallback={<header className="sticky top-0 z-30 h-14 border-b border-slate-200 bg-white/95" />}
      >
        <Navbar />
      </Suspense>
      {children}
      <Footer />
    </>
  );
}
