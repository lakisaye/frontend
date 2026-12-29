import { describe, expect, it } from "vitest";

import { layoutProblem, moveItem, removeCategory, toItems, toLayout, type LayoutItem } from "./organize";
import type { CollectiveChannels } from "./types";

const channel = (id: string, category: string | null) => ({ id, name: id, category, is_announcement: false }) as CollectiveChannels["channels"][number];
const entry = { categories: [{ id: "A", name: "Aide" }, { id: "B", name: "Bric" }], channels: [channel("un", null), channel("deux", "A"), channel("trois", "A"), channel("quatre", "B")] };
const items = toItems(entry);
const ids = (list: LayoutItem[] | null) => list?.map((item) => item.id).join(" ");

describe("organisation des salons", () => {
    it("passe à plat puis revient à l'identique", () => {
        expect(ids(items)).toBe("un A deux trois B quatre");
        expect(toLayout(items)).toEqual({ channels: ["un"], categories: [{ id: "A", name: "Aide", channels: ["deux", "trois"] }, { id: "B", name: "Bric", channels: ["quatre"] }] });
        expect(toLayout([{ id: "x", kind: "category", name: " Neuve ", isNew: true }]).categories).toEqual([{ id: null, name: "Neuve", channels: [] }]);
    });

    it("laisse de côté les salons archivés", () => {
        const old = { ...channel("vieux", "A"), is_archived: true };
        expect(toItems({ ...entry, channels: [...entry.channels, old] })).toEqual(items);
    });

    it("un salon passe d'une catégorie à l'autre, sans sortir de la liste", () => {
        expect(ids(moveItem(items, "quatre", -1))).toBe("un A deux trois quatre B");
        expect(ids(moveItem(items, "deux", -1))).toBe("un deux A trois B quatre");
        expect(moveItem(items, "un", -1)).toBeNull();
        expect(moveItem(items, "quatre", 1)).toBeNull();
    });

    it("une catégorie se déplace avec ses salons, jamais au-dessus des salons du haut", () => {
        expect(ids(moveItem(items, "B", -1))).toBe("un B quatre A deux trois");
        expect(moveItem(items, "A", -1)).toBeNull();
        expect(moveItem(items, "B", 1)).toBeNull();
    });

    it("supprimer une catégorie garde ses salons", () => {
        expect(ids(removeCategory(items, "B"))).toBe("un quatre A deux trois");
    });

    it("refuse un nom vide ou en double", () => {
        expect(layoutProblem(items)).toBeNull();
        expect(layoutProblem([...items, { id: "C", kind: "category", name: " " }])).toMatch("Donnez un nom");
        expect(layoutProblem([...items, { id: "C", kind: "category", name: " aide" }])).toMatch("même nom");
    });
});
