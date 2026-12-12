import { describe, expect, it } from "vitest";

import { monogram, prettyWebsite, SLUG_PATTERN, slugify } from "./constants";

describe("slugify", () => {
    it("normalise accents, espaces et symboles", () => {
        expect(slugify("Kinshasa Devs & Co")).toBe("kinshasa-devs-co");
        expect(slugify("  École Supérieure d'Informatique ")).toBe("ecole-superieure-d-informatique");
    });

    it("produit un identifiant valide et limité à 39 caractères", () => {
        const slug = slugify("Une organisation au nom vraiment très très long - édition 2026");
        expect(slug.length).toBeLessThanOrEqual(39);
        expect(SLUG_PATTERN.test(slug)).toBe(true);
    });
});

describe("SLUG_PATTERN", () => {
    it("refuse majuscules, tirets en bord et identifiants d'un caractère", () => {
        for (const bad of ["Acme", "-acme", "acme-", "a", "ac me"]) expect(SLUG_PATTERN.test(bad)).toBe(false);
        expect(SLUG_PATTERN.test("kin-devs")).toBe(true);
    });
});

describe("monogram / prettyWebsite", () => {
    it("formate pour l'affichage", () => {
        expect(monogram("KivuTech Labs")).toBe("KL");
        expect(monogram("acme")).toBe("AC");
        expect(prettyWebsite("https://www.acme.cd/")).toBe("acme.cd");
    });
});
