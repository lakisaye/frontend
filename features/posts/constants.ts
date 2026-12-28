import { FlaskConical, GitBranch, Rocket, TriangleAlert, Users, type LucideIcon } from "lucide-react";

import type { PostKind } from "./types";

/** Style des entrées de journal de projet (publications de type « Projet »). */
export const PROJECT_ENTRY_STYLES: Record<string, { color: string; Icon: LucideIcon }> = {
    evolution: { color: "text-emerald-700", Icon: Rocket },
    problem: { color: "text-rose-700", Icon: TriangleAlert },
    test_link: { color: "text-blue-700", Icon: FlaskConical },
    decision: { color: "text-slate-700", Icon: GitBranch },
    testers_call: { color: "text-orange-600", Icon: Users },
};

/** « question » : seulement les anciennes questions du fil ; une nouvelle a sa page (décision 43). */
export const POST_KINDS: { id: PostKind; label: string; badge: string; placeholder: string }[] = [
    {
        id: "classic",
        label: "Publication libre",
        badge: "Publication",
        placeholder: "Partagez un retour technique, une avancée produit ou une ressource utile à la communauté…",
    },
    {
        id: "code",
        label: "Extrait de code",
        badge: "Extrait technique",
        placeholder: "Décrivez le contexte de votre extrait (astuce, middleware, optimisation SQL, hook)…",
    },
    {
        id: "question",
        label: "Question",
        badge: "Question technique",
        placeholder: "",
    },
];

/** Types écrits directement dans le fil. */
export const COMPOSER_KINDS = POST_KINDS.filter((kind) => kind.id !== "question");

export const CODE_LANGUAGES = [
    "Python", "TypeScript", "JavaScript", "Go", "Rust", "Java", "Kotlin", "PHP", "C#", "SQL", "Bash", "Autre",
];

export const MAX_IMAGES = 4;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_HASHTAGS = 5;

/** « #Django, api  BuildInPublic » → ["django", "api", "buildinpublic"] (dédoublonnés). */
export function parseHashtags(input: string): string[] {
    const tags: string[] = [];
    for (const raw of input.split(/[\s,]+/)) {
        const tag = raw.replace(/^#+/, "").toLowerCase();
        if (tag && !tags.includes(tag)) tags.push(tag);
    }
    return tags;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Date relative : « à l'instant », « il y a 5 min », « il y a 3 h », « il y a 2 j », puis la date. */
export function timeAgo(iso: string, now: Date = new Date()): string {
    const date = new Date(iso);
    const diff = now.getTime() - date.getTime();
    if (diff < MINUTE) return "à l'instant";
    if (diff < HOUR) return `il y a ${Math.floor(diff / MINUTE)} min`;
    if (diff < DAY) return `il y a ${Math.floor(diff / HOUR)} h`;
    if (diff < 7 * DAY) return `il y a ${Math.floor(diff / DAY)} j`;
    return date.toLocaleDateString("fr-FR", {
        day: "numeric", month: "short", year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
    });
}
