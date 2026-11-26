import React from "react";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/toast";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

export const metadata = {
  title: "Sangisa — Réseau social des développeurs & Catalogue d'API",
  description:
    "Plateforme sociale dédiée aux développeurs pour construire leur identité technique, partager leurs projets et exposer leurs API.",
};

/**
 * Layout racine Next.js App Router pour l'application Sangisa.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={cn("font-sans", geist.variable)}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {/* <Navbar /> */}
        <main className="min-h-[calc(100vh-14rem)]">{children}</main>
        {/* <Footer /> */}
        <Toaster />
      </body>
    </html>
  );
}
