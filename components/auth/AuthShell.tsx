'use client';

import React from 'react';
import { ArrowLeft, HeartHandshake, MessageCircle, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { CURRENT_USER, SUGGESTED_DEVELOPERS } from '@/data/sangisaData';

export type AuthRoutePath =
  | '/login'
  | '/register'
  | '/forgot-password'
  | '/reset-password'
  | '/verify-email'
  | '/verify-2fa'
  | '/onboarding';

export interface QuickProfileOption {
  id: string;
  name: string;
  firstName: string;
  email: string;
  role: string;
  city: string;
  initials: string;
  avatarTone: 'blue' | 'orange' | 'slate' | 'emerald' | 'indigo' | 'amber';
  statusNote: string;
}

const RECENT_PROFILES: QuickProfileOption[] = [
  {
    id: CURRENT_USER.id,
    name: CURRENT_USER.name,
    firstName: 'Jonas',
    email: 'jonas@kivutech.dev',
    role: CURRENT_USER.role,
    city: 'Kinshasa',
    initials: CURRENT_USER.initials,
    avatarTone: CURRENT_USER.avatarTone,
    statusNote: 'En ligne · KivuTech Labs',
  },
  {
    id: SUGGESTED_DEVELOPERS[0].id,
    name: SUGGESTED_DEVELOPERS[0].name,
    firstName: 'Amina',
    email: 'amina@dakargeo.io',
    role: SUGGESTED_DEVELOPERS[0].role,
    city: 'Dakar',
    initials: SUGGESTED_DEVELOPERS[0].initials,
    avatarTone: SUGGESTED_DEVELOPERS[0].avatarTone,
    statusNote: 'Active il y a 5 min · DakarGeo',
  },
];

interface AuthShellProps {
  activePath: AuthRoutePath;
  asideTitle: string;
  asideSubtitle: string;
  onQuickSelectProfile?: (profile: QuickProfileOption) => void;
  selectedQuickEmail?: string;
  children: React.ReactNode;
}

const AUTH_FLOW_LINKS: { path: AuthRoutePath; label: string }[] = [
  { path: '/login', label: 'Connexion' },
  { path: '/register', label: 'Inscription' },
  { path: '/verify-email', label: 'Vérif. e-mail' },
  { path: '/verify-2fa', label: '2FA' },
  { path: '/forgot-password', label: 'Oubli MDP' },
  { path: '/reset-password', label: 'Nouveau MDP' },
  { path: '/onboarding', label: 'Bienvenue' },
];

const COMMUNITY_VOICES = [
  {
    name: 'Jonas K.',
    initials: 'JK',
    tone: 'blue' as const,
    city: 'Kinshasa',
    note: 'Vient de partager un retour d’expérience avec la communauté',
  },
  {
    name: 'Amina D.',
    initials: 'AD',
    tone: 'orange' as const,
    city: 'Dakar',
    note: 'Discute dans le salon Entraide & Projets',
  },
  {
    name: 'Nadia B.',
    initials: 'NB',
    tone: 'emerald' as const,
    city: 'Casablanca',
    note: 'Recherche des collaborateurs sur une mission produit',
  },
];

/**
 * Gabarit d'authentification Sangisa lumineux, chaleureux et humain,
 * inspiré des réseaux sociaux grand public (style Facebook) :
 * récit communautaire et connexions récentes à gauche, carte blanche épurée à droite.
 */
export function AuthShell({
  activePath,
  asideTitle,
  asideSubtitle,
  onQuickSelectProfile,
  selectedQuickEmail,
  children,
}: AuthShellProps) {
  const showRecentProfiles = activePath === '/login' && Boolean(onQuickSelectProfile);

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#f0f2f5] text-slate-900">
      {/* Barre supérieure discrète */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 pt-5 sm:px-8">
        <a
          href="/home"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-xs ring-1 ring-slate-200/80 transition-colors hover:bg-white hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Découvrir Sangisa</span>
        </a>

        <div className="hidden items-center gap-2 text-xs text-slate-500 sm:inline-flex">
          <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          <span>Espace membre sécurisé &amp; humain</span>
        </div>
      </header>

      {/* Contenu principal centré en deux colonnes */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-8 lg:py-10">
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Colonne gauche : Identité humaine, visages & présence communautaire */}
          <section className="space-y-7 lg:col-span-6">
            <div>
              <a
                href="/home"
                aria-label="Accueil Sangisa"
                className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
              >
                <img
                  src="/assets/aistudio/Logo_Sangisa_en_2d0513b8.png"
                  alt="Sangisa"
                  referrerPolicy="no-referrer"
                  className="h-10 w-auto object-contain sm:h-11"
                />
              </a>

              <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-[34px] sm:leading-[1.18]">
                {asideTitle}
              </h1>
              <p className="mt-3 max-w-lg text-base leading-relaxed text-slate-600">
                {asideSubtitle}
              </p>
            </div>

            {/* Bloc "Connexions récentes" façon Facebook sur /login */}
            {showRecentProfiles ? (
              <div className="space-y-3">
                <div>
                  <h2 className="font-display text-sm font-semibold text-slate-800">
                    Connexions récentes
                  </h2>
                  <p className="text-xs text-slate-500">
                    Cliquez sur un profil pour pré-remplir votre accès en un geste.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:max-w-md">
                  {RECENT_PROFILES.map((profile) => {
                    const isSelected = selectedQuickEmail === profile.email;
                    return (
                      <button
                        key={profile.id}
                        type="button"
                        onClick={() => onQuickSelectProfile?.(profile)}
                        className={`group relative overflow-hidden rounded-2xl border bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${
                          isSelected
                            ? 'border-blue-600 ring-2 ring-blue-600/20 shadow-sm'
                            : 'border-slate-200/90 shadow-xs'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="relative">
                            <Avatar
                              initials={profile.initials}
                              name={profile.name}
                              tone={profile.avatarTone}
                              size="lg"
                            />
                            <span
                              aria-hidden="true"
                              className="absolute right-0 bottom-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500"
                            />
                          </div>
                          {isSelected && (
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                              Sélectionné
                            </span>
                          )}
                        </div>
                        <p className="mt-3 truncate font-display text-sm font-bold text-slate-900 group-hover:text-blue-700">
                          {profile.name}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-slate-500">
                          {profile.city} · {profile.statusNote.split('·')[0].trim()}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Cartes humaines d'activité communautaire sur les autres pages */
              <div className="hidden space-y-3 sm:block lg:max-w-md">
                {COMMUNITY_VOICES.map((member) => (
                  <div
                    key={member.name}
                    className="flex items-center gap-3.5 rounded-2xl border border-white bg-white/90 px-4 py-3 shadow-xs"
                  >
                    <div className="relative shrink-0">
                      <Avatar
                        initials={member.initials}
                        name={member.name}
                        tone={member.tone}
                        size="md"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900">
                        {member.name}{' '}
                        <span className="font-normal text-slate-400">· {member.city}</span>
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-600">{member.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Preuve sociale chaleureuse */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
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
          </section>

          {/* Colonne droite : Carte blanche élevée façon réseau social */}
          <section className="mx-auto w-full max-w-[440px] lg:col-span-6 lg:max-w-[460px]">
            {children}

            <p className="mt-4 px-2 text-center text-xs text-slate-500">
              <Sparkles className="mr-1 inline h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              <strong className="font-semibold text-slate-700">Créez votre espace</strong>{' '}
              pour partager vos réalisations, vos API ou vos offres avec votre réseau.
            </p>
          </section>
        </div>
      </main>

      {/* Pied de page sobre + navigation rapide entre écrans */}
      <footer className="border-t border-slate-200/80 bg-white/80">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-8">
          <nav
            aria-label="Pages d'authentification disponibles"
            className="flex flex-wrap items-center gap-1.5"
          >
            <span className="mr-1 text-[11px] font-medium text-slate-400">
              Parcours :
            </span>
            {AUTH_FLOW_LINKS.map((item) => {
              const isActive = item.path === activePath;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <p className="text-[11px] text-slate-400">
            Sangisa © 2026 · Réseau humain &amp; collaboratif
          </p>
        </div>
      </footer>
    </div>
  );
}
