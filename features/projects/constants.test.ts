import { describe, expect, it } from "vitest";

import { ENTRY_KIND_IDS, entryFields, plural, projectHref } from "./constants";

describe("projects constants", () => {
    it("builds project links", () => {
        expect(projectHref("biloko-pay")).toBe("/projects/biloko-pay");
    });

    it("pluralizes counts", () => {
        expect(plural(1, "testeur")).toBe("1 testeur");
        expect(plural(3, "lien")).toBe("3 liens");
        expect(plural(2, "problème ouvert", "problèmes ouverts")).toBe("2 problèmes ouverts");
    });

    it("shows version and URL fields only where they make sense", () => {
        expect(entryFields("evolution")).toEqual({ version: true, url: false });
        expect(entryFields("test_link")).toEqual({ version: false, url: true });
        expect(entryFields("testers_call")).toEqual({ version: false, url: true });
        expect(entryFields("problem")).toEqual({ version: false, url: false });
        expect(ENTRY_KIND_IDS).toHaveLength(5);
    });
});
