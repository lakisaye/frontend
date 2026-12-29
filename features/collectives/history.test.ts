import { describe, expect, it } from "vitest";

import { changesOf, eventText } from "./history";
import type { Collective, CollectiveEvent, CollectiveInput } from "./types";

const event = (data: Partial<CollectiveEvent>): CollectiveEvent => ({
    id: "1", kind: "updated", kind_label: "", actor_name: "Ada", member_name: "", changes: [], before: "", after: "",
    created_at: "2026-12-29T10:00:00Z", ...data,
} as CollectiveEvent);

describe("eventText (collectifs)", () => {
    it("dit qui a fait quoi", () => {
        expect(eventText(event({ changes: ["nom", "accroche"], before: "Django", after: "Django RDC" })))
            .toBe("Ada a renommé « Django » en « Django RDC » et a modifié : accroche");
        expect(eventText(event({ kind: "role", member_name: "Bob", before: "Membre", after: "Modérateur" })))
            .toBe("Ada a changé le rôle de Bob : Membre → Modérateur");
        expect(eventText(event({ kind: "joined", member_name: "Ada" }))).toBe("Ada a rejoint le collectif");
        expect(eventText(event({ kind: "joined", member_name: "Bob" }))).toBe("Ada a accepté Bob");
    });

    it("raconte la vie des salons", () => {
        expect(eventText(event({ kind: "ch_updated", changes: ["nom", "sujet"], before: "Aide", after: "Entraide" })))
            .toBe("Ada a renommé le salon « Aide » en « Entraide » et a modifié : sujet");
        expect(eventText(event({ kind: "ch_updated", changes: ["sujet"], before: "Aide", after: "Aide" }))).toBe("Ada a modifié le salon « Aide » : sujet");
        expect(eventText(event({ kind: "ch_deleted", before: "Aide" }))).toBe("Ada a supprimé le salon « Aide »");
    });

    it("reste lisible quand un compte n'existe plus", () => {
        expect(eventText(event({ kind: "transferred", actor_name: "", member_name: "Bob" }))).toContain("est supprimé");
        expect(eventText(event({ kind: "joined", actor_name: "", member_name: "" }))).toBe("Un compte supprimé a rejoint le collectif");
    });
});

describe("changesOf (collectifs)", () => {
    it("n'envoie que les champs modifiés", () => {
        const collective = { name: "Django", tagline: "", join_mode: "approval", technologies: [{ id: "a" }, { id: "b" }] } as Collective;
        const input = { name: "Django", tagline: "Ensemble", join_mode: "approval", technologies: ["b", "a"] } as CollectiveInput;
        expect(changesOf(collective, input)).toEqual({ tagline: "Ensemble" });
    });
});
