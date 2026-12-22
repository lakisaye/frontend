import React from "react";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import localFont from "next/font/local";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/toast";
import { NavigationProgress } from "@/components/shared/NavigationProgress";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { QueryProvider } from "@/components/shared/QueryProvider";
import { ConfirmProvider } from "@/components/shared/ConfirmDialog";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SITE_URL } from "@/lib/seo/metadata";
import { SITE_NAME } from "@/lib/seo/text";

// Polices hébergées dans app/fonts : aucune requête vers Google au build, en dev ni chez l'utilisateur.
// Chaque `variable` remplace la variable du même nom du thème Tailwind (globals.css) :
// font-sans → Geist, font-display (titres) → Plus Jakarta Sans, font-mono → JetBrains Mono.
const geist = localFont({
  src: "./fonts/geist-variable.woff2",
  variable: "--font-sans",
  weight: "100 900",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
const jakarta = localFont({
  src: "./fonts/plus-jakarta-sans-latin-wght-normal.woff2",
  variable: "--font-display",
  weight: "200 800",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
const jetbrains = localFont({
  src: "./fonts/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--font-mono",
  weight: "100 800",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "monospace"],
});

/** viewport-fit=cover : les barres fixes peuvent respecter les zones de sécurité (encoche, barre d'accueil iOS). */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

const SITE_TITLE = "Sangisa — Réseau social des développeurs & Catalogue d'API";
const SITE_DESCRIPTION =
  "Plateforme sociale dédiée aux développeurs pour construire leur identité technique, partager leurs projets et exposer leurs API.";

/**
 * Valeurs par défaut des cartes de lien. Les pages partageables (publication, profil, API, offre…)
 * les remplacent par leur propre contenu : voir lib/seo/pages.ts.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "fr_FR",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: "/sangisa.png", width: 1278, height: 1231, alt: SITE_NAME }],
  },
  twitter: { card: "summary", title: SITE_TITLE, description: SITE_DESCRIPTION, images: ["/sangisa.png"] },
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
    <html lang="fr" className={cn("font-sans", geist.variable, jakarta.variable, jetbrains.variable)}>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <NavigationProgress>
          <MotionProvider>
            <QueryProvider>
              <TooltipProvider>
                <ConfirmProvider>
                  <main className="min-h-[calc(100vh-14rem)]">{children}</main>
                </ConfirmProvider>
              </TooltipProvider>
              <Toaster />
            </QueryProvider>
          </MotionProvider>
        </NavigationProgress>
      </body>
    </html>
  );
}
