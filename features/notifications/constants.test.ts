import { describe, expect, it } from "vitest";

import { actorsLabel, badgeLabel, dateGroup } from "./constants";

const people = (...names: string[]) => names.map((display_name) => ({ display_name }));

describe("actorsLabel", () => {
    it("nomme un, deux ou plusieurs membres", () => {
        expect(actorsLabel(people("Ada"), 1)).toBe("Ada");
        expect(actorsLabel(people("Ada", "Bob"), 2)).toBe("Ada et Bob");
        expect(actorsLabel(people("Ada", "Bob", "Eve"), 3)).toBe("Ada, Bob et 1 autre");
        expect(actorsLabel(people("Ada", "Bob", "Eve"), 12)).toBe("Ada, Bob et 10 autres");
        expect(actorsLabel([], 0)).toBe("");
    });
});

describe("dateGroup", () => {
    const now = new Date(2026, 11, 13, 10, 0);
    it("classe par jour calendaire", () => {
        expect(dateGroup(new Date(2026, 11, 13, 0, 5).toISOString(), now)).toBe("Aujourd'hui");
        expect(dateGroup(new Date(2026, 11, 12, 23, 59).toISOString(), now)).toBe("Hier");
        expect(dateGroup(new Date(2026, 11, 8).toISOString(), now)).toBe("Cette semaine");
        expect(dateGroup(new Date(2026, 10, 30).toISOString(), now)).toBe("Plus ancien");
    });
});

describe("badgeLabel", () => {
    it("plafonne à 99+", () => {
        expect(badgeLabel(7)).toBe("7");
        expect(badgeLabel(120)).toBe("99+");
    });
});
