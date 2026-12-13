import { describe, expect, it } from "vitest";

import { nextVote, plural, questionHref, reputationLevel, scoreAfter } from "./constants";

describe("votes", () => {
    it("bascule le vote et annule en recliquant", () => {
        expect(nextVote(0, 1)).toBe(1);
        expect(nextVote(1, 1)).toBe(0);
        expect(nextVote(1, -1)).toBe(-1);
        expect(nextVote(-1, -1)).toBe(0);
    });

    it("recalcule le score localement", () => {
        expect(scoreAfter(3, 0, 1)).toBe(4);
        expect(scoreAfter(3, 1, -1)).toBe(1);
        expect(scoreAfter(3, -1, 0)).toBe(4);
    });
});

describe("libellés", () => {
    it("accorde le pluriel et construit les liens", () => {
        expect(plural(1, "réponse")).toBe("1 réponse");
        expect(plural(3, "réponse")).toBe("3 réponses");
        expect(questionHref("abc")).toBe("/community/questions/abc");
    });
});

describe("réputation", () => {
    it("situe le membre et indique le palier suivant", () => {
        expect(reputationLevel(0)).toMatchObject({ label: "Nouveau", next: { label: "Contributeur", missing: 50 } });
        expect(reputationLevel(50).label).toBe("Contributeur");
        expect(reputationLevel(250)).toMatchObject({ label: "Confirmé", next: { label: "Expert", missing: 750 } });
        expect(reputationLevel(1500)).toMatchObject({ label: "Expert", next: null });
    });
});
