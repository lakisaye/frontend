import { CURRENCIES } from "@/features/opportunities/constants";

import type {
    CompensationModel, Mission, MissionCategory, MissionStatus, MissionSummary, ParticipationFormat, ParticipationMode, ProposalStatus,
    SubmissionStatus,
} from "./types";

/** Libellés (mêmes valeurs que les choix du backend, apps/missions/models.py). */
export const CATEGORIES: { value: MissionCategory; label: string }[] = [
    { value: "challenge", label: "Défi technique" },
    { value: "service", label: "Prestation professionnelle" },
    { value: "project", label: "Projet" },
    { value: "expertise", label: "Expertise" },
    { value: "collaboration", label: "Collaboration" },
    { value: "volunteering", label: "Bénévolat" },
];

export const COMPENSATION_MODELS: { value: CompensationModel; label: string; hint: string }[] = [
    { value: "fixed", label: "Prix fixe", hint: "Un montant global pour toute la mission." },
    { value: "reward", label: "Récompense", hint: "Une dotation partagée entre les gagnants." },
    { value: "negotiable", label: "Budget négociable", hint: "Une fourchette ; le prix se fixe avec le prestataire." },
    { value: "hourly", label: "Tarif horaire", hint: "Un tarif par heure et une estimation du nombre d’heures." },
    { value: "daily", label: "Tarif journalier", hint: "Un tarif par jour et une estimation du nombre de jours." },
    { value: "milestones", label: "Paiement par étapes", hint: "Un total réparti entre des étapes validées." },
    { value: "volunteer", label: "Bénévole", hint: "Mission non rémunérée (association, open source…)." },
    { value: "equity", label: "Participation au capital", hint: "Des parts de la structure plutôt qu’un paiement." },
    { value: "other", label: "Autre", hint: "Précisez la forme de rétribution." },
];

/** Modèles qui demandent un montant, une estimation d'unités, une précision écrite. */
export const PRICED: CompensationModel[] = ["fixed", "reward", "negotiable", "hourly", "daily", "milestones"];
/** Modèles permis selon le mode (une compétition se récompense, est bénévole ou autre). */
export const COMPETITION_MODELS: CompensationModel[] = ["reward", "volunteer", "other"];
export const modelsFor = (mode: ParticipationMode) =>
    COMPENSATION_MODELS.filter((m) => (mode === "competition" ? COMPETITION_MODELS.includes(m.value) : m.value !== "reward"));

export const MODES: { value: ParticipationMode; label: string; hint: string }[] = [
    { value: "attribution", label: "Attribution", hint: "Vous recevez des propositions et choisissez un prestataire." },
    { value: "collaboration", label: "Collaboration", hint: "Vous retenez plusieurs contributeurs qui réalisent la mission ensemble." },
    { value: "competition", label: "Compétition", hint: "Les participants soumettent leur travail ; vous classez les meilleurs." },
];

/** Explication affichée sur la fiche, selon le mode. */
export const MODE_EXPLANATION: Record<ParticipationMode, string> = {
    attribution: "les membres envoient une proposition (prix, délai, méthode) ; le publieur retient un prestataire, qui livre son travail. Le publieur valide la livraison ou demande des corrections.",
    collaboration: "les membres envoient une proposition ; le publieur retient plusieurs contributeurs puis lance la collaboration. Les contributeurs livrent ensemble ; le publieur valide ou demande des corrections.",
    competition: "les membres s’inscrivent, seuls ou en équipe selon le format, et soumettent leur travail avant la date limite. Le publieur évalue les soumissions et publie le classement des gagnants.",
};

export const FORMATS: { value: ParticipationFormat; label: string }[] = [
    { value: "individual", label: "Individuelle" },
    { value: "team", label: "En équipe" },
    { value: "both", label: "Individuelle ou en équipe" },
];

export const SUBMISSION_BADGE: Record<SubmissionStatus, string> = {
    submitted: "bg-indigo-50 text-indigo-700 border-indigo-200",
    evaluated: "bg-slate-100 text-slate-700 border-slate-200",
    winner: "bg-amber-50 text-amber-800 border-amber-300",
};
export const MAX_PRIZES = 5;
export const UNITS: CompensationModel[] = ["hourly", "daily"];
export const TERMS: CompensationModel[] = ["equity", "other"];

export const MISSION_STATUS: Record<MissionStatus, { label: string; badge: string }> = {
    draft: { label: "Brouillon", badge: "bg-amber-50 text-amber-800 border-amber-200" },
    open: { label: "Ouverte", badge: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    in_progress: { label: "En cours", badge: "bg-blue-50 text-blue-700 border-blue-200" },
    in_review: { label: "En évaluation", badge: "bg-indigo-50 text-indigo-700 border-indigo-200" },
    completed: { label: "Terminée", badge: "bg-slate-100 text-slate-700 border-slate-200" },
    cancelled: { label: "Annulée", badge: "bg-red-50 text-red-700 border-red-200" },
};

export const PROPOSAL_BADGE: Record<ProposalStatus, string> = {
    pending: "bg-amber-50 text-amber-800 border-amber-200",
    accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
    declined: "bg-slate-100 text-slate-600 border-slate-200",
};

/** Limites (identiques au backend, services.LIST_LIMITS / MAX_MILESTONES). */
export const LIST_LIMITS = { deliverables: 10, acceptance_criteria: 10, skills: 12 } as const;
export const MAX_MILESTONES = 6;

const number = (value: number) => new Intl.NumberFormat("fr-FR").format(value).replace(/\u202f/g, " ");

export function currencySymbol(currency: string | undefined): string {
    return CURRENCIES.find((c) => c.value === currency)?.symbol ?? currency ?? "";
}

export function formatAmount(value: number | null | undefined, currency: string | undefined): string {
    return value == null ? "" : `${number(value)} ${currencySymbol(currency)}`;
}

type Pay = Pick<MissionSummary, "compensation_model" | "amount" | "amount_max" | "currency" | "estimated_units" | "compensation_terms">;

/** « 1 500 $ », « 1 000 – 2 000 € », « 40 $ / heure (~20 h) », « Bénévole »… */
export function formatCompensation(mission: Pay): string {
    const { amount, amount_max: max, currency, estimated_units: units } = mission;
    switch (mission.compensation_model) {
        case "volunteer":
            return "Bénévole";
        case "equity":
            return `Capital : ${mission.compensation_terms}`;
        case "other":
            return mission.compensation_terms || "À définir";
        case "negotiable":
            return max && max !== amount ? `${number(amount ?? 0)} – ${formatAmount(max, currency)}` : formatAmount(amount, currency);
        case "hourly":
            return `${formatAmount(amount, currency)} / heure${units ? ` (~${units} h)` : ""}`;
        case "daily":
            return `${formatAmount(amount, currency)} / jour${units ? ` (~${units} j)` : ""}`;
        case "milestones":
            return `${formatAmount(amount, currency)} par étapes`;
        case "reward":
            return `${formatAmount(amount, currency)} de dotation`;
        default:
            return formatAmount(amount, currency);
    }
}

/** Les compétences d'une carte : technologies du catalogue, puis compétences libres. */
export function missionSkills(mission: Pick<MissionSummary, "technologies" | "skills">): string[] {
    const names = mission.technologies.map((t) => t.name);
    return [...names, ...mission.skills.filter((s) => !names.some((n) => n.toLowerCase() === s.toLowerCase()))];
}

/** « Plus que 3 jours », « Dernier jour », « Clôturée » : relatif à aujourd'hui. */
export function deadlineLabel(deadline: string | null | undefined, today = new Date(), competition = false): string {
    if (!deadline) return "";
    const end = new Date(`${deadline}T00:00:00`);
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const days = Math.round((end.getTime() - start.getTime()) / 86_400_000);
    const verb = competition ? "s’inscrire" : "proposer";
    if (days < 0) return competition ? "Inscriptions closes" : "Propositions closes";
    if (days === 0) return `Dernier jour pour ${verb}`;
    return `Plus que ${days} jour${days > 1 ? "s" : ""} pour ${verb}`;
}

const today = () => new Date().toLocaleDateString("en-CA");

/** Compétition dont la date de remise annoncée court encore : elle ne se clôture qu'ensuite. */
export const submissionsRunning = (mission: Mission) =>
    mission.status === "open" && Boolean(mission.delivery_deadline) && mission.delivery_deadline! >= today();

/** Travaux remis, résultats attendus : l'annulation n'est plus possible. */
export const awaitsResults = (mission: Mission) => mission.mode === "competition" && (mission.status === "in_review"
    || (mission.status === "open" && Boolean(mission.delivery_deadline) && !submissionsRunning(mission) && mission.submissions_count > 0));
