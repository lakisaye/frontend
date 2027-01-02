import { describe, expect, it } from "vitest";

import { changesOf, eventText } from "./history";
import type { Project, ProjectEvent, ProjectInput } from "./types";

const event = (data: Partial<ProjectEvent>): ProjectEvent => ({
    id: "1", kind: "updated", kind_label: "", actor_name: "Ada", member_name: "", changes: [], before: "", after: "",
    created_at: "2026-12-29T10:00:00Z", ...data,
} as ProjectEvent);

describe("eventText (projets)", () => {
    it("dit qui a fait quoi", () => {
        expect(eventText(event({ changes: ["nom", "statut"], before: "Mbote", after: "Mbote Pay" })))
            .toBe("Ada a renommé « Mbote » en « Mbote Pay » et a modifié : statut");
        expect(eventText(event({ kind: "link_removed", after: "Démo" }))).toBe("Ada a retiré le lien de test « Démo »");
        expect(eventText(event({ kind: "transferred", member_name: "Bob" }))).toBe("Ada a transmis le projet à Bob");
        expect(eventText(event({ kind: "api_linked", after: "Kongo Pay" }))).toBe("Ada a associé l'API « Kongo Pay »");
        expect(eventText(event({ kind: "api_unlinked" }))).toBe("Ada a retiré une API privée");
    });

    it("reste lisible quand un compte n'existe plus", () => {
        expect(eventText(event({ kind: "transferred", actor_name: "", member_name: "Bob" }))).toContain("le compte de son auteur est supprimé");
        expect(eventText(event({ kind: "removed", member_name: "" }))).toBe("Ada a retiré un compte supprimé de l'équipe");
    });
});

describe("changesOf", () => {
    it("n'envoie que les champs modifiés", () => {
        const project = { name: "Mbote", status: "in_progress", github_url: "", technologies: [{ id: "a" }, { id: "b" }] } as Project;
        const input = { name: "Mbote", status: "completed", github_url: "", technologies: ["b", "a"] } as ProjectInput;
        expect(changesOf(project, input)).toEqual({ status: "completed" });
        expect(changesOf(project, { ...input, technologies: ["a"] })).toEqual({ status: "completed", technologies: ["a"] });
    });
});
