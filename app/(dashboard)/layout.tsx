import React, { Suspense } from "react";
import { Navbar } from "@/components/shared/Navbar";
import { SessionProvider } from "@/features/auth/components/SessionProvider";
import { SessionGate } from "@/features/auth/components/SessionGate";
import { SafetyProvider } from "@/features/moderation/components/SafetyProvider";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // Le SessionProvider lit l'URL (usePathname) : avec cacheComponents, il doit être
    // sous Suspense pour que les routes dynamiques ([id], [slug]) se prérendent.
    <Suspense fallback={<header className="sticky top-0 z-30 h-14 border-b border-slate-200 bg-white/95" />}>
      <SessionProvider>
        <Navbar />
        <SafetyProvider>
          <SessionGate>{children}</SessionGate>
        </SafetyProvider>
      </SessionProvider>
    </Suspense>
  );
}
