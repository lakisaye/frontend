import { describe, expect, it } from "vitest";

import { ApiError } from "@/lib/api/errors";

import { INITIAL_STATE, type OnboardingState } from "../types";

import { buildOnboardingPayload, describeOnboardingError, normalizeWebsite } from "./onboarding-service";

const tech = { id: "t-1", name: "Django", slug: "django" };

function state(overrides: Partial<OnboardingState>): OnboardingState {
    return { ...INITIAL_STATE, firstName: " Amani ", lastName: "Kabila", ...overrides };
}

describe("buildOnboardingPayload", () => {
    it("refuse un état sans type de compte", () => {
        expect(() => buildOnboardingPayload(state({}))).toThrow();
    });

    it("développeur : compétences et situation, ni entreprise ni besoin", () => {
        const payload = buildOnboardingPayload(state({
            accountType: "developer",
            skills: [{ technology: tech, level: "expert" }],
            experience: "senior",
            openToOpportunities: true,
            lookingFor: ["job"],
            companyName: "Ignorée",
            needGoals: ["website"],
        }));
        expect(payload).toMatchObject({
            account_type: "developer",
            first_name: "Amani",
            skills: [{ technology: "t-1", level: "expert" }],
            experience_level: "senior",
            open_to_opportunities: true,
            looking_for: ["job"],
        });
        expect(payload).not.toHaveProperty("company");
        expect(payload).not.toHaveProperty("need");
    });

    it("entrepreneur : entreprise et besoin, jamais de compétences", () => {
        const payload = buildOnboardingPayload(state({
            accountType: "entrepreneur",
            openToOpportunities: true,
            skills: [{ technology: tech, level: "expert" }],
            companyName: " Mbote Market ",
            companySector: "commerce",
            companySize: "11-50",
            needGoals: ["ecommerce"],
            needTimeline: "asap",
        }));
        expect(payload.open_to_opportunities).toBe(false);
        expect(payload).not.toHaveProperty("skills");
        expect(payload.company).toEqual({ name: "Mbote Market", sector: "commerce", size: "11-50", website: "" });
        expect(payload.need).toEqual({ goals: ["ecommerce"], collaboration: [], timeline: "asap" });
    });

    it("entrepreneur sans entreprise : company = null", () => {
        const payload = buildOnboardingPayload(state({ accountType: "entrepreneur", hasCompany: false }));
        expect(payload.company).toBeNull();
    });

    it("informaticien : domaines, compétences et situation, ni entreprise ni besoin", () => {
        const payload = buildOnboardingPayload(state({
            accountType: "it_professional",
            itDomains: ["networks", "cybersecurity"],
            skills: [{ technology: tech, level: "advanced" }],
            experience: "confirmed",
            openToOpportunities: true,
            companyName: "Ignorée",
            needGoals: ["website"],
        }));
        expect(payload).toMatchObject({
            account_type: "it_professional",
            it_domains: ["networks", "cybersecurity"],
            skills: [{ technology: "t-1", level: "advanced" }],
            experience_level: "confirmed",
            open_to_opportunities: true,
        });
        expect(payload).not.toHaveProperty("company");
        expect(payload).not.toHaveProperty("need");
    });

    it("les domaines ne partent qu'avec le parcours informaticien", () => {
        expect(buildOnboardingPayload(state({ accountType: "developer", itDomains: ["networks"] }))).not.toHaveProperty("it_domains");
    });

    it("les deux : compétences et entreprise, pas de besoin", () => {
        const payload = buildOnboardingPayload(state({ accountType: "both", companyName: "Studio" }));
        expect(payload.skills).toEqual([]);
        expect(payload.company?.name).toBe("Studio");
        expect(payload).not.toHaveProperty("need");
    });
});

describe("normalizeWebsite", () => {
    it("ajoute https:// si l'utilisateur ne l'a pas tapé", () => {
        expect(normalizeWebsite(" mbote.cd ")).toBe("https://mbote.cd");
        expect(normalizeWebsite("http://mbote.cd")).toBe("http://mbote.cd");
        expect(normalizeWebsite("")).toBe("");
    });
});

describe("describeOnboardingError", () => {
    it("message précis et étape à rouvrir pour une erreur de champ imbriqué", () => {
        const error = new ApiError(400, { company: { website: ["Saisissez une URL valide."] } });
        expect(describeOnboardingError(error)).toEqual({ message: "Site web : Saisissez une URL valide.", step: "company" });
    });

    it("erreur de champ simple", () => {
        const error = new ApiError(400, { first_name: ["Ce champ est requis."] });
        expect(describeOnboardingError(error)).toEqual({ message: "Prénom : Ce champ est requis.", step: "identity" });
    });

    it("erreur générale ou serveur injoignable : message sans étape", () => {
        expect(describeOnboardingError(new ApiError(400, { detail: "Déjà terminée." }))).toEqual({ message: "Déjà terminée.", step: null });
        expect(describeOnboardingError(new ApiError(0, null)).step).toBeNull();
    });
});
