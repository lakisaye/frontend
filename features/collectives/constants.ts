import type { CollectiveCategory, CollectivePostKind, CollectiveRole, CoverTone, JoinMode, ResourceKind } from "./types";

export const CATEGORIES: Record<CollectiveCategory, string> = {
    languages: "Langages",
    frameworks: "Frameworks",
    mobile: "Mobile",
    data: "Bases de données & data",
    devops: "DevOps & cloud",
    ai: "Intelligence artificielle",
    security: "Sécurité",
    architecture: "Architecture",
    design: "Design & produit",
    career: "Carrière & freelance",
    other: "Autre",
};

export const JOIN_MODES: Record<JoinMode, { label: string; visibility: string; description: string; tone: string }> = {
    open: {
        label: "Ouvert", visibility: "Public", tone: "text-emerald-700",
        description: "Tout le monde lit les discussions ; on rejoint en un clic.",
    },
    approval: {
        label: "Sur approbation", visibility: "Public", tone: "text-orange-600",
        description: "La vitrine est publique ; les discussions sont réservées aux membres acceptés.",
    },
    invite: {
        label: "Sur invitation", visibility: "Privé", tone: "text-orange-600",
        description: "Invisible pour qui n'est ni membre ni invité.",
    },
};

/** Dégradés de couverture (maquette) et pastilles de monogramme. */
export const COVER_TONES: Record<CoverTone, { label: string; cover: string; badge: string; swatch: string }> = {
    blue: { label: "Bleu", cover: "from-blue-900 via-blue-700 to-slate-900", badge: "from-blue-700 to-indigo-600", swatch: "bg-blue-700" },
    emerald: { label: "Émeraude", cover: "from-emerald-900 via-emerald-700 to-slate-900", badge: "from-emerald-600 to-teal-600", swatch: "bg-emerald-700" },
    orange: { label: "Orange", cover: "from-orange-700 via-amber-600 to-slate-900", badge: "from-orange-600 to-amber-500", swatch: "bg-orange-600" },
    slate: { label: "Ardoise", cover: "from-slate-900 via-slate-800 to-blue-950", badge: "from-slate-800 to-slate-600", swatch: "bg-slate-800" },
    violet: { label: "Violet", cover: "from-violet-900 via-violet-700 to-slate-900", badge: "from-violet-700 to-fuchsia-600", swatch: "bg-violet-700" },
};

export const POST_KINDS: Record<CollectivePostKind, { label: string; badge: string }> = {
    debate: { label: "Débat technique", badge: "bg-blue-50 text-blue-700" },
    feedback: { label: "Retour d'expérience", badge: "bg-emerald-50 text-emerald-700" },
    tip: { label: "Astuce", badge: "bg-amber-50 text-amber-800" },
    watch: { label: "Veille", badge: "bg-violet-50 text-violet-700" },
    announcement: { label: "Annonce", badge: "bg-orange-50 text-orange-700" },
};

export const RESOURCE_KINDS: Record<ResourceKind, string> = {
    documentation: "Documentation officielle",
    tutorial: "Tutoriel",
    repository: "Dépôt de code",
    example: "Exemple de projet",
    guide: "Guide communautaire",
    link: "Lien utile",
};

export const ROLES: Record<CollectiveRole, { label: string; badge: string }> = {
    creator: { label: "Créateur", badge: "bg-orange-50 text-orange-700 ring-orange-200" },
    admin: { label: "Administrateur", badge: "bg-blue-50 text-blue-700 ring-blue-200" },
    moderator: { label: "Modérateur", badge: "bg-violet-50 text-violet-700 ring-violet-200" },
    member: { label: "Membre", badge: "bg-slate-50 text-slate-600 ring-slate-200" },
};

export const ROLE_RANK: Record<CollectiveRole, number> = { creator: 0, admin: 1, moderator: 2, member: 3 };

export const canAdmin = (role?: CollectiveRole | null) => role === "creator" || role === "admin";
export const canModerate = (role?: CollectiveRole | null) => canAdmin(role) || role === "moderator";

/** Monogramme d'un collectif : initiales des deux premiers mots (« Django Kinshasa » → « DK »). */
export function monogram(name: string): string {
    const words = name.trim().split(/[\s\-_]+/).filter(Boolean);
    const letters = words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? "?").slice(0, 2);
    return letters.toUpperCase();
}

/** « 1 membre », « 1 240 membres ». */
export function plural(n: number, singular: string, pluralForm = `${singular}s`): string {
    return `${n.toLocaleString("fr-FR")} ${n > 1 ? pluralForm : singular}`;
}

/** Libellé du bouton d'adhésion selon ma situation. */
export function joinLabel(joinMode: JoinMode, viewer: { role: CollectiveRole | null; request: string | null }): string {
    if (viewer.role) return "Membre";
    if (viewer.request === "invitation") return "Accepter l'invitation";
    if (viewer.request === "request") return "Demande envoyée";
    return joinMode === "approval" ? "Demander à rejoindre" : "Rejoindre";
}
