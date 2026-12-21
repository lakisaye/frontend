import React from 'react';
import Link from 'next/link';
import { HeartHandshake, MessageCircle, Users } from 'lucide-react';
import { Avatar } from '@/components/Avatar';

interface AuthShellProps {
  asideTitle: string;
  asideSubtitle: string;
  /** « Connexions récentes » (page de connexion), affichées sous le titre de gauche. */
  recentConnexion?: React.ReactNode | null;
  /** Membres et repères de la communauté sous le texte de gauche (inscription). */
  showCommunity?: boolean;
  children: React.ReactNode;
}

/**
 * inspiré des réseaux sociaux grand public (style Facebook) :
 * récit communautaire et connexions récentes à gauche, carte blanche épurée à droite.
 */
export function AuthShell({
  asideTitle,
  asideSubtitle,
  recentConnexion,
  showCommunity = true,
  children,
}: AuthShellProps) {

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#f0f2f5] text-slate-900">

      {/* Contenu principal centré en deux colonnes */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 max-sm:py-5 sm:px-8 lg:py-10">
        <div className="grid w-full grid-cols-1 items-center gap-10 max-sm:gap-6 lg:grid-cols-12 lg:gap-12">
          {/* Colonne gauche : Identité humaine, visages & présence communautaire */}
          <section className="space-y-7 lg:col-span-6">
            <div>
              <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-slate-900 max-sm:mt-0 max-sm:text-2xl sm:text-[34px] sm:leading-[1.18]">
                {asideTitle}
              </h1>

              {/* Connexions récentes : au-dessus du texte d'accroche */}
              {recentConnexion}

              {/* Mobile : accroche et preuve sociale masquées pour amener le formulaire à l'écran. */}
              <p className="mt-3 max-w-lg text-base leading-relaxed text-slate-600 max-sm:hidden">
                {asideSubtitle}
              </p>
            </div>

            {showCommunity && <>
            {/* Preuve sociale chaleureuse */}
            <div className="flex flex-wrap items-center gap-4 pt-1 max-sm:hidden">
              <div className="flex -space-x-2.5">
                <div className="rounded-full ring-2 ring-[#f0f2f5]">
                  <Avatar initials="JK" name="Jonas Kabasele" tone="blue" size="sm" />
                </div>
                <div className="rounded-full ring-2 ring-[#f0f2f5]">
                  <Avatar initials="AD" name="Amina Diallo" tone="orange" size="sm" />
                </div>
                <div className="rounded-full ring-2 ring-[#f0f2f5]">
                  <Avatar initials="CM" name="Cédric Mwamba" tone="slate" size="sm" />
                </div>
                <div className="rounded-full ring-2 ring-[#f0f2f5]">
                  <Avatar initials="NB" name="Nadia Benali" tone="emerald" size="sm" />
                </div>
              </div>
              <p className="text-xs leading-snug text-slate-600">
                <strong className="font-semibold text-slate-900">+12 400 membres</strong>{' '}
                échangent chaque jour sur leurs projets, idées et opportunités.
              </p>
            </div>

            {/* Repères humains compacts */}
            <div className="hidden flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 sm:flex">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                <span>Communautés vivantes</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Discussions directes</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <HeartHandshake className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
                <span>Entraide &amp; projets</span>
              </span>
            </div>
            </>}
          </section>

          {/* Colonne droite : Carte blanche élevée façon réseau social */}
          <section className="mx-auto w-full max-w-[440px] lg:col-span-6 lg:max-w-[460px]">
            {children}
          </section>
        </div>
      </main>
      <footer className="px-4 pb-6 text-center text-xs text-slate-500">
        <nav aria-label="Informations légales" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <Link href="/terms" className="hover:text-slate-900 hover:underline">Conditions d&apos;utilisation</Link>
          <Link href="/privacy" className="hover:text-slate-900 hover:underline">Politique de confidentialité</Link>
          <span>© Sangisa</span>
        </nav>
      </footer>
    </div>
  );
}
