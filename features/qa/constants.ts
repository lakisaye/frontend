import { Bug, HelpCircle, Layers, Lightbulb, Users, type LucideIcon } from "lucide-react";

import type { QaTab, QuestionKind, VoteValue } from "./types";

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
