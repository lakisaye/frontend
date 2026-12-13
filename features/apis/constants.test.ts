import { describe, expect, it } from "vitest";

import { curlExample, formatRating, linesOf, monogram } from "./constants";

describe("monogram", () => {
    it("prend les initiales", () => {
        expect(monogram("Kongo Pay")).toBe("KP");
        expect(monogram("geo")).toBe("GE");
        expect(monogram("  ")).toBe("API");
    });
});

describe("formatRating", () => {
    it("affiche la note à la française", () => {
        expect(formatRating(4.25)).toBe("4,3");
        expect(formatRating(null)).toBe("—");
    });
});

describe("linesOf", () => {
    it("garde les lignes utiles", () => {
        expect(linesOf("Webhooks\n\n  Sandbox \n")).toEqual(["Webhooks", "Sandbox"]);
        expect(linesOf("a\nb\nc", 2)).toEqual(["a", "b"]);
    });
});

describe("curlExample", () => {
    it("construit l'appel", () => {
        expect(curlExample("https://api.x.dev/v1/", "GET", "/items")).toBe(
            'curl -X GET "https://api.x.dev/v1/items" \\\n  -H "Authorization: Bearer <VOTRE_CLE>"',
        );
        expect(curlExample("https://api.x.dev", "POST", "/pay", '{"a":1}')).toContain("-d '{\"a\":1}'");
    });
});
