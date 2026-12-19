import type {
    ItDomain,
    AchievementKind,
    BannerTone,
    CertificationKind,
    GeneralSkillCategory,
    GeneralSkillLevel,
    LinkKind,
    Profile,
    SkillLevel,
} from "./types";

export const BANNER_TONES: Record<BannerTone, { label: string; banner: string; swatch: string }> = {
    blue: { label: "Bleu", banner: "from-blue-800 via-blue-600 to-sky-400", swatch: "bg-blue-600" },
    orange: { label: "Orange", banner: "from-orange-700 via-orange-500 to-amber-300", swatch: "bg-orange-500" },
    emerald: { label: "Émeraude", banner: "from-emerald-800 via-emerald-600 to-teal-300", swatch: "bg-emerald-600" },
    slate: { label: "Ardoise", banner: "from-slate-900 via-slate-700 to-slate-500", swatch: "bg-slate-700" },
    violet: { label: "Violet", banner: "from-violet-800 via-violet-600 to-fuchsia-400", swatch: "bg-violet-600" },
};

export const SKILL_LEVELS: { value: SkillLevel; label: string; dots: number }[] = [
    { value: "learning", label: "En apprentissage", dots: 1 },
    { value: "intermediate", label: "Intermédiaire", dots: 2 },
    { value: "advanced", label: "Avancé", dots: 3 },
    { value: "expert", label: "Expert", dots: 4 },
];

/** Compétences générales : cinq paliers d'auto-évaluation (curseur), avec un repère concret. */
export const GENERAL_SKILL_LEVELS: { value: GeneralSkillLevel; label: string; hint: string }[] = [
    { value: 1, label: "Notions", hint: "Bases acquises, je progresse encore." },
    { value: 2, label: "Intermédiaire", hint: "Autonome sur les situations courantes." },
    { value: 3, label: "Confirmé", hint: "Maîtrise solide, éprouvée sur le terrain." },
    { value: 4, label: "Avancé", hint: "Référent, je gère les situations complexes." },
    { value: 5, label: "Expert", hint: "J'encadre, je forme et je fais référence." },
];

export function generalSkillLevel(value: number) {
    return GENERAL_SKILL_LEVELS.find((level) => level.value === value) ?? GENERAL_SKILL_LEVELS[2];
}

export const GENERAL_SKILL_CATEGORIES: { value: GeneralSkillCategory; label: string }[] = [
    { value: "it", label: "Informatique" },
    { value: "management", label: "Gestion & management" },
    { value: "communication", label: "Communication" },
    { value: "leadership", label: "Leadership" },
    { value: "methodology", label: "Méthodes & organisation" },
    { value: "business", label: "Business & stratégie" },
    { value: "design", label: "Design & créativité" },
    { value: "language", label: "Langues" },
    { value: "other", label: "Autre" },
];

/** Réalisations et distinctions : type, avec la question qui aide à remplir l'intitulé. */
export const ACHIEVEMENT_KINDS: { value: AchievementKind; label: string; placeholder: string }[] = [
    { value: "achievement", label: "Réalisation", placeholder: "Ex. Migration de 2 M de transactions sans interruption" },
    { value: "award", label: "Distinction", placeholder: "Ex. 1er prix du Hackathon de Kinshasa" },
    { value: "publication", label: "Publication / intervention", placeholder: "Ex. Conférence « Django à grande échelle »" },
    { value: "other", label: "Autre accomplissement", placeholder: "Ex. Mentor de 30 développeurs débutants" },
];

/** Certifications et formations complémentaires (onglet Formations). */
export const CERTIFICATION_KINDS: { value: CertificationKind; label: string; placeholder: string; issuer: string }[] = [
    { value: "certification", label: "Certification", placeholder: "Ex. AWS Certified Solutions Architect", issuer: "Ex. Amazon Web Services" },
    { value: "course", label: "Formation complémentaire", placeholder: "Ex. Bootcamp développement mobile", issuer: "Ex. Kadea Academy, Coursera…" },
];

export const LINK_KINDS: { value: LinkKind; label: string; placeholder: string }[] = [
    { value: "github", label: "GitHub", placeholder: "https://github.com/votre-compte" },
    { value: "gitlab", label: "GitLab", placeholder: "https://gitlab.com/votre-compte" },
    { value: "linkedin", label: "LinkedIn", placeholder: "https://www.linkedin.com/in/votre-profil" },
    { value: "stackoverflow", label: "Stack Overflow", placeholder: "https://stackoverflow.com/users/…" },
    { value: "x", label: "X (Twitter)", placeholder: "https://x.com/votre-compte" },
    { value: "website", label: "Site web", placeholder: "https://votre-site.dev" },
    { value: "blog", label: "Blog", placeholder: "https://blog.votre-site.dev" },
    { value: "other", label: "Autre", placeholder: "https://…" },
];

/** Devine le type d'un lien d'après son adresse (saisie plus rapide). */
export function guessLinkKind(url: string): LinkKind | null {
    let host: string;
    try {
        host = new URL(url).hostname.toLowerCase();
    } catch {
        return null;
    }
    const is = (domain: string) => host === domain || host.endsWith(`.${domain}`);
    if (is("github.com")) return "github";
    if (is("gitlab.com")) return "gitlab";
    if (is("linkedin.com")) return "linkedin";
    if (is("stackoverflow.com") || is("stackexchange.com")) return "stackoverflow";
    if (is("x.com") || is("twitter.com")) return "x";
    return null;
}

// --- Dates -------------------------------------------------------------------

const monthYear = new Intl.DateTimeFormat("fr-FR", { month: "short", year: "numeric" });

/** « janv. 2022 – aujourd'hui · 2 ans 3 mois » */
export function formatPeriod(start: string, end: string | null | undefined, now = new Date()): string {
    const startDate = new Date(`${start}T00:00:00`);
    const endDate = end ? new Date(`${end}T00:00:00`) : now;
    const months = Math.max(
        1,
        (endDate.getFullYear() - startDate.getFullYear()) * 12 + endDate.getMonth() - startDate.getMonth() + 1,
    );
    const years = Math.floor(months / 12);
    const rest = months % 12;
    const duration = [
        years ? `${years} an${years > 1 ? "s" : ""}` : "",
        rest ? `${rest} mois` : "",
    ].filter(Boolean).join(" ");
    const range = `${monthYear.format(startDate)} – ${end ? monthYear.format(endDate) : "aujourd'hui"}`;
    return `${range} · ${duration}`;
}

export function formatYears(start: number, end: number | null | undefined): string {
    if (!end) return `${start} – en cours`;
    return start === end ? String(start) : `${start} – ${end}`;
}

export function memberSince(dateJoined: string): string {
    return new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date(dateJoined));
}

// --- Complétude --------------------------------------------------------------

export interface CompletionStep {
    key: string;
    label: string;
    done: boolean;
}

/** Étapes d'un profil complet, affichées au propriétaire pour l'aider à le remplir. */
export function profileCompletion(profile: Profile): { percent: number; steps: CompletionStep[] } {
    const steps: CompletionStep[] = [
        { key: "avatar", label: "Ajouter une photo", done: Boolean(profile.avatar) },
        { key: "headline", label: "Écrire un titre", done: Boolean(profile.headline) },
        { key: "bio", label: "Vous présenter", done: (profile.bio ?? "").length >= 50 },
        { key: "skills", label: "Ajouter 3 compétences", done: profile.skills.length >= 3 },
        { key: "experiences", label: "Ajouter une expérience", done: profile.experiences.length > 0 },
        { key: "educations", label: "Ajouter une formation", done: profile.educations.length > 0 },
        { key: "links", label: "Ajouter un lien (GitHub…)", done: profile.links.length > 0 },
    ];
    const percent = Math.round((steps.filter((s) => s.done).length / steps.length) * 100);
    return { percent, steps };
}

export function initials(name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean);
    const letters = words.length >= 2 ? words[0][0] + words[1][0] : (words[0] ?? "?").slice(0, 2);
    return letters.toUpperCase();
}

/** Domaines d'un informaticien (mêmes valeurs que `ItDomain`, backend). */
export const IT_DOMAINS: { value: ItDomain; label: string; hint: string }[] = [
    { value: "general", label: "Informatique générale", hint: "Polyvalent·e : postes, bureautique, réseau local, dépannage" },
    { value: "networks", label: "Réseaux & télécoms", hint: "LAN/WAN, routage, Wi-Fi, VoIP" },
    { value: "systems", label: "Systèmes & administration", hint: "Windows Server, Linux, virtualisation" },
    { value: "cybersecurity", label: "Cybersécurité", hint: "Pare-feu, audits, gestion des accès" },
    { value: "cloud_devops", label: "Cloud & DevOps", hint: "AWS, Azure, conteneurs, CI/CD" },
    { value: "databases", label: "Bases de données", hint: "Administration, sauvegardes, performances" },
    { value: "data", label: "Données & BI", hint: "Tableaux de bord, reporting, analyse" },
    { value: "support", label: "Support & assistance", hint: "Helpdesk, assistance aux utilisateurs" },
    { value: "hardware", label: "Maintenance & matériel", hint: "Postes, serveurs, imprimantes, câblage" },
    { value: "it_management", label: "Pilotage du SI", hint: "Gestion de parc, projets IT, prestataires" },
];

export function itDomainLabel(value: string): string {
    return IT_DOMAINS.find((domain) => domain.value === value)?.label ?? value;
}
