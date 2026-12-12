import { describe, expect, it } from "vitest";

import { formatPeriod, formatYears, guessLinkKind, initials, profileCompletion } from "./constants";
import type { Profile } from "./types";

describe("formatPeriod", () => {
    const now = new Date("2026-12-12T00:00:00");

    it("affiche la plage et la durée d'un poste actuel", () => {
        expect(formatPeriod("2022-03-01", null, now)).toBe("mars 2022 – aujourd'hui · 4 ans 10 mois");
    });

    it("compte le mois de début et de fin", () => {
        expect(formatPeriod("2024-01-01", "2024-12-01", now)).toBe("janv. 2024 – déc. 2024 · 1 an");
        expect(formatPeriod("2024-05-01", "2024-05-01", now)).toBe("mai 2024 – mai 2024 · 1 mois");
    });
});

describe("formatYears", () => {
    it("gère formation en cours, sur une année ou plusieurs", () => {
        expect(formatYears(2023, null)).toBe("2023 – en cours");
        expect(formatYears(2023, 2023)).toBe("2023");
        expect(formatYears(2018, 2021)).toBe("2018 – 2021");
    });
});

describe("guessLinkKind", () => {
    it("reconnaît les plateformes courantes, y compris les sous-domaines", () => {
        expect(guessLinkKind("https://github.com/ada")).toBe("github");
        expect(guessLinkKind("https://www.linkedin.com/in/ada")).toBe("linkedin");
        expect(guessLinkKind("https://twitter.com/ada")).toBe("x");
    });

    it("ne se laisse pas tromper par un domaine qui ressemble", () => {
        expect(guessLinkKind("https://github.com.evil.dev/ada")).toBeNull();
        expect(guessLinkKind("https://notgithub.com/ada")).toBeNull();
        expect(guessLinkKind("pas une url")).toBeNull();
    });
});

describe("profileCompletion", () => {
    const empty = {
        avatar: null, headline: "", bio: "", skills: [], experiences: [], educations: [], links: [],
    } as unknown as Profile;

    it("vaut 0 % pour un profil vide et 100 % pour un profil complet", () => {
        expect(profileCompletion(empty).percent).toBe(0);
        const full = {
            ...empty,
            avatar: "http://x/a.webp",
            headline: "Dev",
            bio: "x".repeat(50),
            skills: [{}, {}, {}],
            experiences: [{}],
            educations: [{}],
            links: [{}],
        } as unknown as Profile;
        expect(profileCompletion(full).percent).toBe(100);
    });

    it("exige une présentation d'au moins 50 caractères", () => {
        const steps = profileCompletion({ ...empty, bio: "Court" } as Profile).steps;
        expect(steps.find((s) => s.key === "bio")?.done).toBe(false);
    });
});

describe("initials", () => {
    it("prend les initiales du nom ou les 2 premières lettres", () => {
        expect(initials("Ada Lovelace")).toBe("AL");
        expect(initials("ada")).toBe("AD");
    });
});
