import { describe, expect, it } from "vitest";

import { canAdmin, canModerate, joinLabel, monogram, plural } from "./constants";

describe("collectives constants", () => {
    it("builds monograms", () => {
        expect(monogram("Django Kinshasa")).toBe("DK");
        expect(monogram("rust")).toBe("RU");
        expect(monogram("data-science goma")).toBe("DS");
    });

    it("pluralizes in French", () => {
        expect(plural(1, "membre")).toBe("1 membre");
        expect(plural(1240, "membre").replace(/\s/g, " ")).toBe("1 240 membres");
    });

    it("derives join labels", () => {
        expect(joinLabel("open", { role: null, request: null })).toBe("Rejoindre");
        expect(joinLabel("approval", { role: null, request: null })).toBe("Demander à rejoindre");
        expect(joinLabel("approval", { role: null, request: "request" })).toBe("Demande envoyée");
        expect(joinLabel("invite", { role: null, request: "invitation" })).toBe("Accepter l'invitation");
        expect(joinLabel("open", { role: "member", request: null })).toBe("Membre");
    });

    it("checks roles", () => {
        expect(canAdmin("admin")).toBe(true);
        expect(canAdmin("moderator")).toBe(false);
        expect(canModerate("moderator")).toBe(true);
        expect(canModerate(null)).toBe(false);
    });
});
