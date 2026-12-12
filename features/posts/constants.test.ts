import { describe, expect, it } from "vitest";

import { parseHashtags, timeAgo } from "./constants";

describe("parseHashtags", () => {
    it("nettoie, met en minuscules et dédoublonne", () => {
        expect(parseHashtags("#Django, api  BuildInPublic #django")).toEqual(["django", "api", "buildinpublic"]);
        expect(parseHashtags("  ")).toEqual([]);
    });
});

describe("timeAgo", () => {
    const now = new Date("2026-12-12T12:00:00Z");
    it("formate les durées récentes", () => {
        expect(timeAgo("2026-12-12T11:59:30Z", now)).toBe("à l'instant");
        expect(timeAgo("2026-12-12T11:55:00Z", now)).toBe("il y a 5 min");
        expect(timeAgo("2026-12-12T09:00:00Z", now)).toBe("il y a 3 h");
        expect(timeAgo("2026-12-10T12:00:00Z", now)).toBe("il y a 2 j");
    });
    it("affiche la date au-delà d'une semaine", () => {
        expect(timeAgo("2026-11-02T12:00:00Z", now)).toBe("2 nov.");
        expect(timeAgo("2025-11-02T12:00:00Z", now)).toBe("2 nov. 2025");
    });
});
