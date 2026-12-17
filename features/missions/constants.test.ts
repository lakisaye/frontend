import { describe, expect, it } from "vitest";

import { deadlineLabel, formatCompensation, missionSkills, modelsFor } from "./constants";

const pay = { amount: 1500, amount_max: null, currency: "USD" as const, estimated_units: null, compensation_terms: "" };

describe("rémunération d'une mission", () => {
    it("selon le modèle", () => {
        expect(formatCompensation({ ...pay, compensation_model: "fixed" })).toBe("1 500 $");
        expect(formatCompensation({ ...pay, compensation_model: "negotiable", amount_max: 2000 })).toBe("1 500 – 2 000 $");
        expect(formatCompensation({ ...pay, compensation_model: "hourly", amount: 40, estimated_units: 20 })).toBe("40 $ / heure (~20 h)");
        expect(formatCompensation({ ...pay, compensation_model: "volunteer", amount: null })).toBe("Bénévole");
        expect(formatCompensation({ ...pay, compensation_model: "equity", compensation_terms: "2 %" })).toBe("Capital : 2 %");
    });
});

describe("date limite des propositions", () => {
    const today = new Date(2026, 11, 17);
    it("compte les jours restants", () => {
        expect(deadlineLabel("2026-12-20", today)).toBe("Plus que 3 jours pour proposer");
        expect(deadlineLabel("2026-12-17", today)).toBe("Dernier jour pour proposer");
        expect(deadlineLabel("2026-12-16", today)).toBe("Propositions closes");
        expect(deadlineLabel(null, today)).toBe("");
    });
});

it("compétences sans doublon", () => {
    const technologies = [{ name: "Django" }] as never;
    expect(missionSkills({ technologies, skills: ["django", "Paiement mobile"] })).toEqual(["Django", "Paiement mobile"]);
});

describe("modes collectifs", () => {
    it("réserve la récompense aux compétitions", () => {
        expect(modelsFor("competition").map((m) => m.value)).toEqual(["reward", "volunteer", "other"]);
        expect(modelsFor("attribution").some((m) => m.value === "reward")).toBe(false);
        expect(modelsFor("collaboration").some((m) => m.value === "fixed")).toBe(true);
    });

    it("affiche la dotation et parle d'inscription pour une compétition", () => {
        const today = new Date(2026, 11, 10);
        expect(formatCompensation({ ...pay, compensation_model: "reward", amount: 1000, currency: "USD" })).toBe("1 000 $ de dotation");
        expect(deadlineLabel("2026-12-13", today, true)).toBe("Plus que 3 jours pour s’inscrire");
        expect(deadlineLabel("2026-12-01", today, true)).toBe("Inscriptions closes");
    });
});
