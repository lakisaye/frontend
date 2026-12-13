import { Bug, HelpCircle, Layers, Lightbulb, Users, type LucideIcon } from "lucide-react";

import type { EcosystemKind, EcosystemLevel, QaTab, QuestionKind, VoteValue } from "./types";

export const QUESTION_KINDS: Record<QuestionKind, { label: string; short: string; icon: LucideIcon; tone: string }> = {
    question: { label: "Question technique", short: "Questions techniques", icon: HelpCircle, tone: "text-blue-700" },
    architecture: { label: "Question architecturale", short: "Architecture", icon: Layers, tone: "text-violet-700" },
    collaboration: { label: "Appel à collaborateurs", short: "Collaborateurs", icon: Users, tone: "text-emerald-700" },
    improvement: { label: "Proposition d'amélioration", short: "Améliorations", icon: Lightbulb, tone: "text-amber-700" },
    bug: { label: "Signalement de bug", short: "Signalements de bugs", icon: Bug, tone: "text-rose-700" },
};

export const QA_TABS: { id: QaTab; label: string; authOnly?: boolean }[] = [
    { id: "all", label: "Toutes" },
    { id: "unanswered", label: "Sans réponse" },
    { id: "resolved", label: "Résolues" },
    { id: "popular", label: "Populaires" },
    { id: "following", label: "Suivies", authOnly: true },
];

/** Vote suivant quand on clique « pour » (1) ou « contre » (-1) : recliquer annule. */
export function nextVote(current: number, clicked: 1 | -1): VoteValue {
    return current === clicked ? 0 : clicked;
}

/** Score affiché après un vote, calculé localement (affichage optimiste). */
export function scoreAfter(score: number, current: number, next: VoteValue): number {
    return score - current + next;
}

export function questionHref(id: string) {
    return `/community/questions/${id}`;
}

export function plural(n: number, singular: string, pluralForm = `${singular}s`) {
    return `${n} ${n > 1 ? pluralForm : singular}`;
}

/** Paliers de réputation (barème type Stack Overflow côté API). */
export const REPUTATION_LEVELS = [
    { min: 1000, label: "Expert", badge: "bg-violet-50 text-violet-700 ring-violet-200" },
    { min: 200, label: "Confirmé", badge: "bg-blue-50 text-blue-700 ring-blue-200" },
    { min: 50, label: "Contributeur", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
    { min: 0, label: "Nouveau", badge: "bg-slate-100 text-slate-600 ring-slate-200" },
] as const;

export function reputationLevel(reputation: number) {
    const index = REPUTATION_LEVELS.findIndex((level) => reputation >= level.min);
    const level = REPUTATION_LEVELS[index];
    const next = index > 0 ? REPUTATION_LEVELS[index - 1] : null;
    return { ...level, next: next ? { label: next.label, missing: next.min - reputation } : null };
}

export const ECOSYSTEM_KINDS: Record<EcosystemKind, { label: string; action: string; placeholder: string; tone: string }> = {
    improvement: {
        label: "Amélioration", action: "Publier l'amélioration",
        placeholder: "Titre de votre proposition d'amélioration…", tone: "text-orange-600",
    },
    bug: { label: "Bug signalé", action: "Enregistrer le signalement", placeholder: "Résumé du bug constaté…", tone: "text-rose-700" },
};

export const ECOSYSTEM_LEVELS: Record<EcosystemKind, Record<EcosystemLevel, string>> = {
    bug: { low: "Mineur", medium: "Majeur", high: "Bloquant" },
    improvement: { low: "Impact faible", medium: "Impact moyen", high: "Impact fort" },
};
