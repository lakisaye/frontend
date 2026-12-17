import { describe, expect, it } from "vitest";

import { formatSalary, formatSize, pdfProblem, skillsOf } from "./constants";

const base = { salary_min: null, salary_max: null, currency: "XAF" as const, salary_period: "month" as const, salary_negotiable: false };

describe("formatSalary", () => {
    it("fourchette", () => {
        expect(formatSalary({ ...base, salary_min: 800000, salary_max: 1200000 })).toBe("800 000 – 1 200 000 FCFA / mois");
    });
    it("minimum seul, par an, en euros", () => {
        expect(formatSalary({ ...base, salary_min: 30000, currency: "EUR", salary_period: "year" })).toBe("À partir de 30 000 € / an");
    });
    it("négociable", () => {
        expect(formatSalary({ ...base, salary_negotiable: true })).toBe("À négocier");
        expect(formatSalary({ ...base, salary_max: 2000, currency: "USD", salary_negotiable: true })).toBe("Jusqu'à 2 000 $ / mois · négociable");
    });
    it("rien d'indiqué", () => {
        expect(formatSalary(base)).toBe("Selon profil");
    });
});

describe("compétences d'une carte", () => {
    it("technologies puis compétences libres", () => {
        expect(skillsOf({ technologies: [{ name: "Django" }] as never, required_skills: ["Paie"] })).toEqual(["Django", "Paie"]);
    });
});

describe("documents PDF", () => {
    const file = (name: string, size: number) => new File([new Uint8Array(size)], name, { type: "application/pdf" });

    it("refuse ce qui n'est pas un PDF, vide ou trop lourd", () => {
        expect(pdfProblem(file("cv.docx", 10))).toBe("Seuls les fichiers PDF sont acceptés.");
        expect(pdfProblem(file("cv.pdf", 0))).toBe("Ce fichier est vide.");
        expect(pdfProblem(file("cv.pdf", 5 * 1024 * 1024 + 1))).toBe("Le fichier dépasse 5 Mo.");
        expect(pdfProblem(file("CV.PDF", 2048))).toBeNull();
    });

    it("taille lisible", () => {
        expect(formatSize(200)).toBe("1 Ko");
        expect(formatSize(250 * 1024)).toBe("250 Ko");
        expect(formatSize(1.25 * 1024 * 1024)).toBe("1,3 Mo");
    });
});
