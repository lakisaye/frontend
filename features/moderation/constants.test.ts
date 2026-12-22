import { describe, expect, it } from "vitest";

import { decisionsFor, mainReason, reasonsFor, REASONS } from "./constants";

describe("motifs de signalement", () => {
    it("l'usurpation ne concerne que les profils, où elle vient en premier", () => {
        expect(reasonsFor("member")[0].id).toBe("impersonation");
        expect(reasonsFor("member")).toHaveLength(REASONS.length);
        expect(reasonsFor("post").some((r) => r.id === "impersonation")).toBe(false);
    });

    it("retient le motif le plus cité", () => {
        expect(mainReason([{ reason: "spam" }, { reason: "scam" }, { reason: "scam" }])).toBe("scam");
        expect(mainReason([])).toBe("");
    });
});

describe("décisions", () => {
    it("un profil ne se masque pas", () => {
        expect(decisionsFor("member").map((d) => d.id)).toEqual(["dismiss", "warn", "suspend"]);
        expect(decisionsFor("post").map((d) => d.id)).toContain("hide");
    });
});
