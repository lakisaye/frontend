import type { SelectedTechnology } from "@/features/technologies";

/**
 * Onboarding : état et listes de choix.
 *
 * Les listes ci-dessous sont des énumérations fermées (comme des `TextChoices` Django) :
 * elles devront être reprises à l'identique par le backend quand l'onboarding sera enregistré.
 */

export type AccountType = "developer" | "it_professional" | "entrepreneur" | "both";
export type SkillLevel = "learning" | "intermediate" | "advanced" | "expert";
export type ExperienceLevel = "student" | "junior" | "confirmed" | "senior";

export interface OnboardingSkill {
    technology: SelectedTechnology;
    level: SkillLevel;
}

export interface OnboardingState {
    accountType: AccountType | null;
    // Identité
    firstName: string;
    lastName: string;
    headline: string;
    location: string;
    bio: string;
    // Développeur
    skills: OnboardingSkill[];
    experience: ExperienceLevel | null;
    openToOpportunities: boolean;
    lookingFor: string[];
    // Informaticien
    itDomains: string[];
    // Entrepreneur
    hasCompany: boolean;
    companyName: string;
    companySector: string;
    companySize: string;
    companyWebsite: string;
    needGoals: string[];
    needCollaboration: string[];
    needTimeline: string;
}

export const INITIAL_STATE: OnboardingState = {
    accountType: null,
    firstName: "",
    lastName: "",
    headline: "",
    location: "",
    bio: "",
    skills: [],
    experience: null,
    openToOpportunities: false,
    lookingFor: [],
    itDomains: [],
    hasCompany: true,
    companyName: "",
    companySector: "",
    companySize: "",
    companyWebsite: "",
    needGoals: [],
    needCollaboration: [],
    needTimeline: "",
};

export type StepId = "role" | "identity" | "domains" | "skills" | "situation" | "company" | "need" | "recap";

export interface StepMeta {
    id: StepId;
    label: string;
    title: string;
    description: string;
}

export const STEP_META: Record<StepId, StepMeta> = {
    role: {
        id: "role",
        label: "Votre profil",
        title: "Qu'est-ce qui vous amène sur Sangisa ?",
        description: "Votre réponse adapte la suite de la configuration et ce que vous verrez ensuite.",
    },
    identity: {
        id: "identity",
        label: "Identité",
        title: "Présentez-vous",
        description: "Ces informations apparaissent sur votre profil public.",
    },
    domains: {
        id: "domains",
        label: "Domaines",
        title: "Vos domaines en informatique",
        description: "Choisissez les domaines dans lesquels vous intervenez : ils orientent les missions et les membres proposés.",
    },
    skills: {
        id: "skills",
        label: "Compétences",
        title: "Vos compétences techniques",
        description: "Choisissez jusqu'à 10 technologies et indiquez votre niveau pour chacune.",
    },
    situation: {
        id: "situation",
        label: "Situation",
        title: "Où en êtes-vous ?",
        description: "Pour vous proposer des opportunités et des membres qui vous correspondent.",
    },
    company: {
        id: "company",
        label: "Entreprise",
        title: "Votre entreprise",
        description: "Une page entreprise rassure les développeurs avec qui vous échangerez.",
    },
    need: {
        id: "need",
        label: "Votre besoin",
        title: "De quoi avez-vous besoin ?",
        description: "Décrivez votre besoin simplement, sans termes techniques. Nous trouvons les bons profils.",
    },
    recap: {
        id: "recap",
        label: "Récapitulatif",
        title: "Tout est prêt",
        description: "Vérifiez vos informations. Vous pourrez tout modifier plus tard depuis votre profil.",
    },
};

/** Étapes affichées selon le type de compte (avant le choix : parcours développeur par défaut). */
export function stepsFor(accountType: AccountType | null): StepId[] {
    switch (accountType) {
        case "entrepreneur":
            return ["role", "identity", "company", "need", "recap"];
        case "both":
            return ["role", "identity", "skills", "situation", "company", "recap"];
        case "it_professional":
            return ["role", "identity", "domains", "skills", "situation", "recap"];
        default:
            return ["role", "identity", "skills", "situation", "recap"];
    }
}

export interface Choice {
    value: string;
    label: string;
    hint?: string;
}

export const SKILL_LEVELS: { value: SkillLevel; label: string }[] = [
    { value: "learning", label: "Apprentissage" },
    { value: "intermediate", label: "Intermédiaire" },
    { value: "advanced", label: "Avancé" },
    { value: "expert", label: "Expert" },
];

export const EXPERIENCE_LEVELS: { value: ExperienceLevel; label: string; hint: string }[] = [
    { value: "student", label: "Étudiant·e", hint: "En formation" },
    { value: "junior", label: "Junior", hint: "Moins de 2 ans" },
    { value: "confirmed", label: "Confirmé·e", hint: "2 à 5 ans" },
    { value: "senior", label: "Senior", hint: "Plus de 5 ans" },
];

export const LOOKING_FOR: Choice[] = [
    { value: "freelance", label: "Missions freelance" },
    { value: "job", label: "Un emploi" },
    { value: "open_source", label: "Projets open source" },
    { value: "mentoring", label: "Du mentorat" },
    { value: "cofounder", label: "Rejoindre une startup" },
];

export const COMPANY_SECTORS: Choice[] = [
    { value: "commerce", label: "Commerce & distribution" },
    { value: "finance", label: "Finance & assurance" },
    { value: "health", label: "Santé" },
    { value: "agriculture", label: "Agriculture & agroalimentaire" },
    { value: "education", label: "Éducation & formation" },
    { value: "logistics", label: "Transport & logistique" },
    { value: "media", label: "Médias & communication" },
    { value: "public", label: "Secteur public & ONG" },
    { value: "tech", label: "Numérique & services" },
    { value: "other", label: "Autre" },
];

/** Mêmes valeurs que `OrganizationSize` (backend, apps/organizations). */
export const COMPANY_SIZES: Choice[] = [
    { value: "1-10", label: "1 – 10" },
    { value: "11-50", label: "11 – 50" },
    { value: "51-200", label: "51 – 200" },
    { value: "201-1000", label: "201 – 1 000" },
    { value: "1000+", label: "1 000 +" },
];

export const NEED_GOALS: Choice[] = [
    { value: "website", label: "Un site web", hint: "Vitrine, blog, page de présentation" },
    { value: "mobile_app", label: "Une application mobile", hint: "Android, iPhone" },
    { value: "ecommerce", label: "Une boutique en ligne", hint: "Vendre et encaisser en ligne" },
    { value: "automation", label: "Automatiser une tâche", hint: "Factures, stocks, rapports…" },
    { value: "integration", label: "Connecter mes outils", hint: "Paiement mobile, logiciels, API" },
    { value: "advice", label: "Je ne sais pas encore", hint: "J'ai besoin de conseils" },
];

export const NEED_COLLABORATION: Choice[] = [
    { value: "freelance", label: "Mission ponctuelle", hint: "Un freelance pour un projet précis" },
    { value: "hire", label: "Recrutement", hint: "Un développeur dans mon équipe" },
    { value: "cofounder", label: "Associé technique", hint: "Un CTO pour construire avec moi" },
];

export const NEED_TIMELINES: Choice[] = [
    { value: "asap", label: "Dès que possible" },
    { value: "1-3_months", label: "Dans 1 à 3 mois" },
    { value: "exploring", label: "Je me renseigne" },
];

export function labelOf(choices: Choice[], value: string): string {
    return choices.find((choice) => choice.value === value)?.label ?? value;
}
