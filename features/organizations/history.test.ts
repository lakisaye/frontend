import { describe, expect, it } from "vitest";

import { eventText } from "./history";
import type { OrganizationEvent } from "./types";

const event = (data: Partial<OrganizationEvent>): OrganizationEvent => ({
    id: "1", kind: "updated", kind_label: "", actor_name: "Ada", member_name: "", changes: [], before: "", after: "",
    created_at: "2026-12-29T10:00:00Z", ...data,
} as OrganizationEvent);

describe("eventText", () => {
    it("dit qui a fait quoi", () => {
        expect(eventText(event({ changes: ["nom", "accroche"], before: "Acme", after: "Acme Studio" })))
            .toBe("Ada a renommé « Acme » en « Acme Studio » et a modifié : accroche");
        expect(eventText(event({ kind: "role", member_name: "Bob", before: "Membre", after: "Administrateur" })))
            .toBe("Ada a changé le rôle de Bob : membre → administrateur");
    });

    it("reste lisible quand un compte n'existe plus", () => {
        expect(eventText(event({ kind: "removed", actor_name: "", before: "Membre" })))
            .toBe("Un compte supprimé a retiré un compte supprimé (membre)");
        expect(eventText(event({ kind: "closed", actor_name: "" }))).toContain("dernier membre");
    });
});
