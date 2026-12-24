import { describe, expect, it } from "vitest";

import { MOST_USED_SETTINGS, SETTINGS_ITEMS, searchSettings } from "./settings-nav";

const ids = (query: string) => searchSettings(query).map((item) => item.id);

describe("recherche dans les paramètres", () => {
    it("tout afficher sans recherche", () => {
        expect(ids("  ")).toEqual(SETTINGS_ITEMS.map((item) => item.id));
    });

    it("ignore accents et majuscules", () => {
        expect(ids("SÉCURITÉ")).toContain("security");
        expect(ids("prénom")).toEqual(["account"]);
    });

    it("trouve par mot-clé", () => {
        expect(ids("2fa")).toEqual(["security"]);
        expect(ids("github")).toEqual(["connections"]);
    });

    it("trouve la suppression du compte", () => {
        expect(ids("fermer")).toEqual(["delete"]);
        expect(ids("supprimer compte")).toEqual(["delete"]);
    });

    it("exige tous les mots", () => {
        expect(ids("mot de passe google")).toEqual([]);
    });

    it("les raccourcis mis en avant existent", () => {
        for (const id of MOST_USED_SETTINGS) expect(SETTINGS_ITEMS.some((item) => item.id === id)).toBe(true);
    });
});
