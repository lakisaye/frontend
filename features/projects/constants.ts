import type { LucideIcon } from "lucide-react";

import { PROJECT_ENTRY_STYLES as S } from "@/features/posts/constants";

import type { CoverTone, EntryKind, ProjectCategory, ProjectStatus, TestEnvironment } from "./types";

export const PROJECT_CATEGORIES: { id: ProjectCategory; label: string }[] = [
    { id: "education", label: "Éducation" },
    { id: "payment", label: "Paiement" },
    { id: "mobility", label: "Mobilité & Cartographie" },
    { id: "devtools", label: "Sécurité & DevTools" },
    { id: "health", label: "Santé" },
    { id: "commerce", label: "Commerce" },
    { id: "ai", label: "Intelligence artificielle" },
    { id: "other", label: "Autre" },
];

export const PROJECT_STATUSES: { id: ProjectStatus; label: string }[] = [
    { id: "in_progress", label: "En cours" },
    { id: "completed", label: "Terminé" },
    { id: "abandoned", label: "Abandonné" },
];

/** Filtres du catalogue (la maquette : « Avec API associée » attend l'app API). */
export const PROJECT_FILTERS = [
    { id: "all", label: "Tous les projets" },
    { id: "in_progress", label: "En cours" },
    { id: "completed", label: "Terminés" },
    { id: "abandoned", label: "Abandonnés" },
    { id: "starred", label: "Étoilés" },
    { id: "mine", label: "Mes projets" },
] as const;
export type ProjectFilterId = (typeof PROJECT_FILTERS)[number]["id"];

/** Bannières de la maquette (dégradés sobres). */
export const COVER_THEMES: Record<CoverTone, { bg: string; accent: string; label: string; swatch: string }> = {
    blue: { bg: "from-blue-900 via-blue-800 to-slate-900", accent: "text-blue-200", label: "Bleu", swatch: "bg-blue-800" },
    orange: { bg: "from-slate-900 via-slate-800 to-orange-950", accent: "text-orange-200", label: "Orange", swatch: "bg-orange-700" },
    emerald: { bg: "from-emerald-950 via-slate-900 to-slate-800", accent: "text-emerald-200", label: "Émeraude", swatch: "bg-emerald-800" },
    slate: { bg: "from-slate-900 via-slate-800 to-indigo-950", accent: "text-slate-200", label: "Ardoise", swatch: "bg-slate-800" },
};

export const ENTRY_KINDS: Record<EntryKind, { label: string; color: string; Icon: LucideIcon; hint: string }> = {
    evolution: { label: "Évolution", ...S.evolution, hint: "Nouvelle version, fonctionnalité livrée" },
    problem: { label: "Problème rencontré", ...S.problem, hint: "Blocage, bug, piste recherchée" },
    test_link: { label: "Lien de test", ...S.test_link, hint: "Build, préproduction à essayer" },
    decision: { label: "Décision technique", ...S.decision, hint: "Choix d'architecture, compromis" },
    testers_call: { label: "Appel à testeurs", ...S.testers_call, hint: "Recherche de retours" },
};
export const ENTRY_KIND_IDS = Object.keys(ENTRY_KINDS) as EntryKind[];

export const ENVIRONMENTS: { id: TestEnvironment; label: string }[] = [
    { id: "staging", label: "Staging / Sandbox" },
    { id: "production", label: "Production / Démo" },
    { id: "docs", label: "Documentation test" },
    { id: "package", label: "Binaire / Package" },
];

export const MAX_TECHNOLOGIES = 8;
export const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024;

export const projectHref = (slug: string) => `/projects/${slug}`;

export function plural(n: number, one: string, many = `${one}s`) {
    return `${n} ${n > 1 ? many : one}`;
}

/** Une entrée « Évolution » peut porter une version ; « Lien de test » et « Appel à testeurs », une URL. */
export function entryFields(kind: EntryKind): { version: boolean; url: boolean } {
    return { version: kind === "evolution", url: kind === "test_link" || kind === "testers_call" };
}
