import { describe, expect, it } from "vitest";

import { withQuery } from "./query";

describe("withQuery", () => {
    it("ajoute les paramètres non vides", () => {
        expect(withQuery("/api/v1/technologies/", { search: "dj", page: 2, kind: "" })).toBe(
            "/api/v1/technologies/?search=dj&page=2",
        );
    });

    it("renvoie le chemin seul sans paramètre", () => {
        expect(withQuery("/x/", { a: undefined, b: null })).toBe("/x/");
    });

    it("encode les caractères spéciaux", () => {
        expect(withQuery("/x/", { search: "C# & .NET" })).toBe("/x/?search=C%23+%26+.NET");
    });
});
