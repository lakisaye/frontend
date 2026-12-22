import type { Decision, Queue, ReportReason, TargetType } from "./types";

/** Motifs proposés au membre, avec des exemples pour choisir sans hésiter. */
export const REASONS: { id: ReportReason; label: string; hint: string }[] = [
    { id: "spam", label: "Spam ou publicité", hint: "Messages répétés, promotion non sollicitée, faux engagement." },
    { id: "scam", label: "Arnaque ou offre trompeuse", hint: "Faux emploi, demande d'argent, investissement douteux." },
    { id: "harassment", label: "Harcèlement ou intimidation", hint: "Insultes, attaques répétées contre une personne." },
    { id: "hate", label: "Propos haineux ou discriminatoires", hint: "Attaque liée à l'origine, la religion, le genre, le handicap…" },
    { id: "violence", label: "Violence ou menaces", hint: "Menace, incitation à la violence, images choquantes." },
    { id: "self_harm", label: "Suicide ou automutilation", hint: "Une personne semble en danger ou encourage à se faire du mal." },
    { id: "sexual", label: "Nudité ou contenu sexuel", hint: "Images ou propos à caractère sexuel." },
    { id: "privacy", label: "Atteinte à la vie privée", hint: "Données personnelles, photo ou conversation publiées sans accord." },
    { id: "impersonation", label: "Faux compte ou usurpation d'identité", hint: "Le compte se fait passer pour quelqu'un d'autre." },
    { id: "malware", label: "Code malveillant ou lien piégé", hint: "Virus, hameçonnage, vol de clés ou de mots de passe." },
    { id: "ip", label: "Propriété intellectuelle", hint: "Code, texte ou marque utilisés sans autorisation." },
    { id: "illegal", label: "Contenu illégal", hint: "Vente interdite, activité criminelle." },
    { id: "other", label: "Autre problème", hint: "Expliquez-nous ce qui ne va pas." },
];

export const REASON_LABELS = Object.fromEntries(REASONS.map((r) => [r.id, r.label])) as Record<ReportReason, string>;

/** « Signaler cette publication », « Signaler ce profil »… */
export const TARGET_NAMES: Record<TargetType, string> = {
    member: "ce profil",
    post: "cette publication",
    comment: "ce commentaire",
    collective_post: "cette discussion",
    collective_comment: "ce commentaire",
    question: "cette question",
    answer: "cette réponse",
    project: "ce projet",
    api: "cette API",
    api_review: "cet avis",
    api_discussion: "cette discussion",
    api_reply: "cette réponse",
    job: "cette offre",
    mission: "cette mission",
    message: "ce message",
};

/** L'usurpation d'identité vise un compte : proposée en premier pour un profil, absente ailleurs. */
export function reasonsFor(type: TargetType) {
    const others = REASONS.filter((r) => r.id !== "impersonation");
    return type === "member" ? [REASONS.find((r) => r.id === "impersonation")!, ...others] : others;
}

export const QUEUES: { id: Queue; label: string; empty: string }[] = [
    { id: "open", label: "À examiner", empty: "Aucun signalement en attente." },
    { id: "appeals", label: "Contestations", empty: "Aucune contestation en attente." },
    { id: "closed", label: "Traités", empty: "Aucun dossier traité pour l'instant." },
];

export const DECISIONS: { id: Decision; label: string; hint: string }[] = [
    { id: "dismiss", label: "Aucune infraction", hint: "Le contenu reste en ligne." },
    { id: "warn", label: "Avertir", hint: "Le contenu reste en ligne, l'auteur est prévenu." },
    { id: "hide", label: "Masquer le contenu", hint: "Il disparaît du site, l'auteur est prévenu." },
    { id: "suspend", label: "Suspendre le compte", hint: "Le contenu est masqué et le membre déconnecté." },
];

/** Un profil ne se masque pas : on avertit ou on suspend. */
export function decisionsFor(type: TargetType) {
    return type === "member"
        ? DECISIONS.filter((d) => d.id !== "hide").map((d) => d.id === "suspend" ? { ...d, hint: "Le membre est déconnecté et son profil disparaît." }
            : d.id === "dismiss" ? { ...d, hint: "Le compte n'est pas inquiété." } : { ...d, hint: "Le membre est prévenu." })
        : DECISIONS;
}

export const SUSPENSION_DURATIONS = [
    { days: 1, label: "1 jour" },
    { days: 3, label: "3 jours" },
    { days: 7, label: "7 jours" },
    { days: 30, label: "30 jours" },
    { days: null, label: "Sans date de fin" },
] as const;

/** Motif le plus cité par les signaleurs : proposé par défaut au modérateur. */
export function mainReason(reports: readonly { reason: ReportReason }[]): ReportReason | "" {
    const counts = new Map<ReportReason, number>();
    for (const { reason } of reports) counts.set(reason, (counts.get(reason) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
}
