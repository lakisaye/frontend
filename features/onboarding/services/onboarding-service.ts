import { api } from "@/lib/api/client";
import { getErrorMessage, isApiError } from "@/lib/api/errors";
import type { Schemas } from "@/lib/api/types";

import type { OnboardingState, StepId } from "../types";

export type OnboardingStatus = Schemas["OnboardingStatus"];
export type OnboardingRequest = Schemas["OnboardingRequest"];

const URL = "/api/v1/profiles/me/onboarding/";

export function getOnboardingStatus(signal?: AbortSignal) {
    return api.get<OnboardingStatus>(URL, { signal });
}

export function completeOnboarding(state: OnboardingState) {
    return api.post<OnboardingStatus>(URL, buildOnboardingPayload(state));
}

export function skipOnboarding() {
    return api.post<OnboardingStatus>(`${URL}skip/`);
}

/**
 * Convertit l'état du formulaire en requête : seuls les champs du parcours choisi
 * sont envoyés (le backend ignore de toute façon ceux de l'autre parcours).
 */
export function buildOnboardingPayload(state: OnboardingState): OnboardingRequest {
    if (!state.accountType) throw new Error("Type de compte manquant.");
    const isDeveloper = state.accountType !== "entrepreneur";
    const isEntrepreneur = state.accountType === "entrepreneur" || state.accountType === "both";

    const payload: OnboardingRequest = {
        account_type: state.accountType,
        first_name: state.firstName.trim(),
        last_name: state.lastName.trim(),
        headline: state.headline.trim(),
        location: state.location.trim(),
        bio: state.bio.trim(),
        open_to_opportunities: isDeveloper && state.openToOpportunities,
    };

    if (isDeveloper) {
        payload.skills = state.skills.map((skill) => ({ technology: skill.technology.id, level: skill.level }));
        payload.experience_level = (state.experience ?? "") as OnboardingRequest["experience_level"];
        payload.looking_for = state.lookingFor as OnboardingRequest["looking_for"];
    }

    if (state.accountType === "it_professional") {
        payload.it_domains = state.itDomains as OnboardingRequest["it_domains"];
    }

    if (isEntrepreneur) {
        payload.company = state.hasCompany
            ? {
                name: state.companyName.trim(),
                sector: state.companySector as Schemas["OnboardingCompanyRequest"]["sector"],
                size: state.companySize as Schemas["OnboardingCompanyRequest"]["size"],
                website: normalizeWebsite(state.companyWebsite),
            }
            : null;
    }

    if (state.accountType === "entrepreneur") {
        payload.need = {
            goals: state.needGoals as Schemas["OnboardingNeedRequest"]["goals"],
            collaboration: state.needCollaboration as Schemas["OnboardingNeedRequest"]["collaboration"],
            timeline: state.needTimeline as Schemas["OnboardingNeedRequest"]["timeline"],
        };
    }

    return payload;
}

/** « mbote.cd » → « https://mbote.cd » : on n'oblige pas l'utilisateur à taper le protocole. */
export function normalizeWebsite(value: string): string {
    const trimmed = value.trim();
    if (!trimmed) return "";
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/** Libellés lisibles des champs renvoyés par le backend, et l'étape où les corriger. */
const FIELD_INFO: Record<string, { label: string; step: StepId }> = {
    account_type: { label: "Type de compte", step: "role" },
    first_name: { label: "Prénom", step: "identity" },
    last_name: { label: "Nom", step: "identity" },
    headline: { label: "Titre", step: "identity" },
    location: { label: "Localisation", step: "identity" },
    bio: { label: "Présentation", step: "identity" },
    it_domains: { label: "Domaines", step: "domains" },
    skills: { label: "Compétences", step: "skills" },
    experience_level: { label: "Niveau d'expérience", step: "situation" },
    looking_for: { label: "Ce que vous recherchez", step: "situation" },
    company: { label: "Entreprise", step: "company" },
    "company.name": { label: "Nom de l'entreprise", step: "company" },
    "company.website": { label: "Site web", step: "company" },
    "company.sector": { label: "Secteur d'activité", step: "company" },
    "company.size": { label: "Taille de l'équipe", step: "company" },
    need: { label: "Votre besoin", step: "need" },
};

function firstMessage(value: unknown): string | null {
    if (typeof value === "string") return value;
    if (Array.isArray(value)) {
        for (const item of value) {
            const message = firstMessage(item);
            if (message) return message;
        }
    }
    if (value && typeof value === "object") {
        for (const item of Object.values(value)) {
            const message = firstMessage(item);
            if (message) return message;
        }
    }
    return null;
}

/**
 * Traduit un refus du backend en message précis (« Site web : Saisissez une URL valide. »)
 * et indique l'étape à rouvrir pour corriger. Sinon : message général, pas d'étape.
 */
export function describeOnboardingError(error: unknown): { message: string; step: StepId | null } {
    if (isApiError(error) && error.status === 400 && error.data && typeof error.data === "object") {
        const data = error.data as Record<string, unknown>;
        for (const [field, value] of Object.entries(data)) {
            if (field === "detail") continue;
            let key = field;
            if (value && typeof value === "object" && !Array.isArray(value)) {
                const sub = Object.keys(value as object)[0];
                if (sub && FIELD_INFO[`${field}.${sub}`]) key = `${field}.${sub}`;
            }
            const info = FIELD_INFO[key];
            const message = firstMessage(value);
            if (info && message) return { message: `${info.label} : ${message}`, step: info.step };
        }
    }
    return { message: getErrorMessage(error), step: null };
}
