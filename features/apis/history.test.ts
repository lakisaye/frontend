import { describe, expect, it } from "vitest";

import { addressMoved, changesOf, eventText } from "./history";
import type { Api, ApiEvent, ApiInput } from "./types";

const event = (kind: ApiEvent["kind"], extra: Partial<ApiEvent> = {}) =>
    ({ id: "1", kind, kind_label: "", actor_name: "Ada", changes: [], before: "", after: "", created_at: "", ...extra }) as ApiEvent;

describe("historique d'une API", () => {
    it("dit qui a fait quoi", () => {
        expect(eventText(event("published"))).toBe("Ada a publié l'API");
        expect(eventText(event("updated", { changes: ["nom", "URL de base"], before: "A", after: "B" }))).toBe("Ada a renommé « A » en « B » et a modifié : URL de base");
        expect(eventText(event("archived", { actor_name: "" }))).toBe("Un compte supprimé a archivé l'API");
    });
    it("n'envoie que les champs changés", () => {
        const api = { name: "Pay", base_url: "https://a.dev", features: ["x"], technologies: [{ id: "2" }, { id: "1" }] } as unknown as Api;
        const input = { name: "Pay", base_url: "https://b.dev", features: ["x"], technologies: ["1", "2"] } as unknown as ApiInput;
        expect(changesOf(api, input)).toEqual({ base_url: "https://b.dev" });
    });
    it("signale une adresse changée depuis moins de 30 jours", () => {
        const now = Date.parse("2027-01-31T12:00:00Z");
        expect(addressMoved({ address_changed_at: "2027-01-15T12:00:00Z" }, now)).toContain("15 janvier");
        expect(addressMoved({ address_changed_at: "2026-12-01T12:00:00Z" }, now)).toBeNull();
        expect(addressMoved({ address_changed_at: null }, now)).toBeNull();
    });
});
