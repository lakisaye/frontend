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
    it("raconte la documentation, les offres et les versions", () => {
        expect(eventText(event("doc_added", { after: "POST /pay" }))).toBe("Ada a documenté POST /pay");
        expect(eventText(event("doc_updated", { before: "GET /a", after: "GET /a", changes: ["résumé"] }))).toBe("Ada a modifié « GET /a » : résumé");
        expect(eventText(event("plan_updated", { before: "Pro · 25 $", after: "Pro · 30 $", changes: ["prix"] }))).toBe("Ada a changé « Pro · 25 $ » en « Pro · 30 $ » : prix");
        expect(eventText(event("plan_removed", { before: "Pro · 30 $" }))).toBe("Ada a retiré l'offre « Pro · 30 $ »");
        expect(eventText(event("version", { after: "v2" }))).toBe("Ada a annoncé la version v2");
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
