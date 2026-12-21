import { describe, expect, it } from "vitest";

import { looksLikeUrl } from "./LinkField";

describe("looksLikeUrl", () => {
    it("accepte les adresses complètes, avec ou sans protocole", () => {
        for (const url of ["example.com", "https://example.com", "http://docs.djangoproject.com/fr/5.0/", "github.com/org/repo?tab=readme"]) {
            expect(looksLikeUrl(url)).toBe(true);
        }
    });

    it("attend une adresse complète avant de demander l'aperçu", () => {
        for (const url of ["", "exa", "example.", "https://", "example .com", "ftp//x"]) {
            expect(looksLikeUrl(url)).toBe(false);
        }
    });
});
