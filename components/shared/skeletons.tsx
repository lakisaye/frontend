import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Squelettes de chargement partagés.
 *
 * Utilisés par les `loading.tsx` (affichés instantanément au clic, car préchargés)
 * et réutilisables dans les composants. Chaque gabarit reprend la grille de la
 * maquette correspondante (largeur, colonnes, cartes) pour que le contenu réel
 * s'installe sans saut de mise en page.
 */

/** Bloc gris avec reflet animé (voir `.skeleton` dans globals.css). */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("skeleton rounded-lg", className)} />;
}

/** Conteneur commun : apparition douce, annonce aux lecteurs d'écran. */
function SkeletonPage({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className={cn("skeleton-enter mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8", className)}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** En-tête de page : petit sur-titre, titre, sous-titre et bouton d'action. */
export function SkeletonHeader({ action = true, bordered = false }: { action?: boolean; bordered?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-4 md:flex-row md:items-end md:justify-between", bordered && "border-b border-slate-200 pb-6")}>
      <div className="space-y-2.5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-7 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      {action && <Skeleton className="h-9 w-36 rounded-lg" />}
    </div>
  );
}

/** Barre de recherche + pastilles de filtre. */
export function SkeletonToolbar() {
  return (
    <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <Skeleton className="h-10 w-full max-w-md" />
      <div className="flex gap-2">
        <Skeleton className="h-8 w-20 rounded-full" />
        <Skeleton className="h-8 w-24 rounded-full" />
        <Skeleton className="h-8 w-16 rounded-full" />
      </div>
    </div>
  );
}

/** Carte générique : icône/avatar, titre, deux lignes de texte, étiquettes. */
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-xl border border-slate-200 bg-white p-5", className)}>
      <div className="flex items-start gap-3">
        <Skeleton className="size-10 shrink-0 rounded-lg" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
      </div>
      <div className="mt-4 flex gap-2">
        <Skeleton className="h-5 w-14 rounded-full" />
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-12 rounded-full" />
      </div>
    </div>
  );
}

/** Publication du fil : auteur, texte, barre d'actions. */
export function SkeletonPost() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-40" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-11/12" />
        <Skeleton className="h-3 w-3/5" />
      </div>
      <div className="mt-5 flex gap-6 border-t border-slate-100 pt-3">
        <Skeleton className="h-4 w-14" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-12" />
      </div>
    </div>
  );
}

/** Ligne de liste (notification, membre, réponse…). */
export function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <Skeleton className="size-9 shrink-0 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3.5 w-3/5" />
        <Skeleton className="h-3 w-2/5" />
      </div>
      <Skeleton className="h-3 w-10" />
    </div>
  );
}

function repeat(n: number, render: (i: number) => ReactNode) {
  return Array.from({ length: n }, (_, i) => render(i));
}

/* ── Gabarits de page ───────────────────────────────────────────────────── */

/** Fil d'actualité (/home) : barre de filtre, puis 3 colonnes 3 / 6 / 3. */
export function FeedSkeleton() {
  return (
    <SkeletonPage label="Chargement du fil d'actualité" className="py-6">
      <div className="mb-6 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <Skeleton className="h-9 w-full max-w-md" />
        <Skeleton className="h-8 w-72 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="hidden space-y-5 lg:col-span-3 lg:block">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
        </aside>
        <div className="space-y-5 lg:col-span-6">
          <Skeleton className="h-28 rounded-xl" />
          {repeat(3, (i) => <SkeletonPost key={i} />)}
        </div>
        <aside className="space-y-5 lg:col-span-3">
          <Skeleton className="h-56 rounded-xl" />
          <Skeleton className="h-44 rounded-xl" />
        </aside>
      </div>
    </SkeletonPage>
  );
}

/**
 * Catalogue : en-tête, recherche, puis grille de cartes.
 * `aside` ajoute la colonne de filtres 3 / 9 (catalogue d'API, communauté).
 */
export function CatalogSkeleton({ label, aside = false, columns = 3, cards = 6, categories = false }: {
  label: string;
  aside?: boolean;
  columns?: 2 | 3;
  cards?: number;
  categories?: boolean;
}) {
  const grid = (
    <div className={cn("grid grid-cols-1 gap-4 md:grid-cols-2", columns === 3 && (aside ? "xl:grid-cols-3" : "lg:grid-cols-3"))}>
      {repeat(cards, (i) => <SkeletonCard key={i} />)}
    </div>
  );
  return (
    <SkeletonPage label={label}>
      <SkeletonHeader />
      <SkeletonToolbar />
      {categories && (
        <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {repeat(6, (i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
        </div>
      )}
      {aside ? (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="hidden space-y-4 lg:col-span-3 lg:block">
            {repeat(4, (i) => (
              <div key={i} className="space-y-2.5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/5" />
              </div>
            ))}
          </aside>
          <div className="lg:col-span-9">{grid}</div>
        </div>
      ) : (
        <div className="mt-8">{grid}</div>
      )}
    </SkeletonPage>
  );
}

/** Page détail : fil d'Ariane, en-tête riche, onglets, contenu 8 / 4. */
export function DetailSkeleton({ label, cover = false }: { label: string; cover?: boolean }) {
  return (
    <SkeletonPage label={label} className="space-y-6">
      <Skeleton className="h-3 w-56" />
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {cover && <Skeleton className="h-28 w-full rounded-none" />}
        <div className="flex items-start gap-4 p-6">
          <Skeleton className="size-14 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2.5">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-7 w-80 max-w-full" />
            <Skeleton className="h-4 w-full max-w-xl" />
            <div className="flex gap-3 pt-1">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
          <Skeleton className="hidden h-9 w-28 sm:block" />
        </div>
      </section>
      <div className="flex gap-4 border-b border-slate-200 pb-2">
        {repeat(4, (i) => <Skeleton key={i} className="h-4 w-20" />)}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Skeleton className="h-56 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
        </div>
        <aside className="space-y-4 lg:col-span-4">
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </aside>
      </div>
    </SkeletonPage>
  );
}

/** Liste principale + colonne latérale (notifications : 8 / 4). */
export function ListSkeleton({ label, aside = true, narrow = false }: { label: string; aside?: boolean; narrow?: boolean }) {
  const list = (
    <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
      {repeat(7, (i) => <SkeletonRow key={i} />)}
    </div>
  );
  return (
    <SkeletonPage label={label} className={narrow ? "max-w-6xl" : undefined}>
      <SkeletonHeader action={false} />
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className={aside ? "space-y-4 lg:col-span-8" : "space-y-4 lg:col-span-12"}>
          <Skeleton className="h-9 w-80 max-w-full" />
          {list}
        </div>
        {aside && (
          <aside className="space-y-4 lg:col-span-4">
            <Skeleton className="h-40 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
          </aside>
        )}
      </div>
    </SkeletonPage>
  );
}

/** Lecture centrée (publication seule) ou formulaire (paramètres, création). */
export function NarrowSkeleton({ label, variant = "post" }: { label: string; variant?: "post" | "form" }) {
  return (
    <SkeletonPage label={label} className={variant === "post" ? "max-w-2xl py-6" : "max-w-3xl space-y-6"}>
      {variant === "post" ? (
        <>
          <Skeleton className="h-3 w-24" />
          <div className="mt-4">
            <SkeletonPost />
          </div>
          <div className="mt-4 space-y-3">
            {repeat(2, (i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
          </div>
        </>
      ) : (
        <>
          <SkeletonHeader action={false} />
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
            {repeat(4, (i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
            <Skeleton className="ml-auto h-9 w-32" />
          </div>
        </>
      )}
    </SkeletonPage>
  );
}

/** Formulaire en étapes (publier une API, créer une mission…) : étapes + 8 / 4. */
export function WizardSkeleton({ label }: { label: string }) {
  return (
    <SkeletonPage label={label}>
      <SkeletonHeader bordered />
      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {repeat(5, (i) => <Skeleton key={i} className="h-12 rounded-lg" />)}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8">
          {repeat(4, (i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl lg:col-span-4" />
      </div>
    </SkeletonPage>
  );
}

/** Messagerie plein écran (/echanges) : serveurs, salons, conversation. */
export function ChatSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Chargement des échanges" className="skeleton-enter flex h-[calc(100vh-4rem)] w-full overflow-hidden">
      <span className="sr-only">Chargement des échanges</span>
      <div className="hidden w-[72px] flex-col items-center gap-3 border-r border-slate-200 bg-slate-100 py-3 lg:flex">
        {repeat(6, (i) => <Skeleton key={i} className="size-11 rounded-2xl" />)}
      </div>
      <div className="hidden w-60 space-y-3 border-r border-slate-200 bg-white p-4 md:block">
        <Skeleton className="h-5 w-32" />
        {repeat(8, (i) => <Skeleton key={i} className="h-4 w-full" />)}
      </div>
      <div className="flex flex-1 flex-col bg-white">
        <div className="flex-1 space-y-6 p-6">
          {repeat(5, (i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="size-9 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className={cn("h-3", i % 2 ? "w-2/3" : "w-11/12")} />
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-200 p-4">
          <Skeleton className="h-11 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
