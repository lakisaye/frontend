// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import type { Experience, Profile, ProfileSkill } from "../types";
import { AboutSection, ExperienceSection, SkillsSection } from "./ProfileSections";

afterEach(cleanup);

const skill = (name: string, level: ProfileSkill["level"]): ProfileSkill => ({
    id: name, technology: { id: name, name, slug: name.toLowerCase() }, level, level_label: level ?? "",
});

const experience: Experience = {
    id: "e1", title: "Développeuse API", company: "Acme", location: "Kinshasa",
    start_date: "2022-03-01", end_date: null, is_current: true, description: "",
};

describe("sections du profil", () => {
    it("masque une section vide pour un visiteur", () => {
        const { container } = render(<SkillsSection skills={[]} isOwner={false} onEdit={() => {}} />);
        expect(container.innerHTML).toBe("");
    });

    it("propose de remplir une section vide à son propriétaire", async () => {
        const onEdit = vi.fn();
        const profile = {
            bio: "", is_owner: true, company: "", location: "",
            user: { id: "u", username: "ada", display_name: "ada", date_joined: "2026-01-15T10:00:00Z" },
        } as unknown as Profile;
        render(<AboutSection profile={profile} onEdit={onEdit} />);
        expect(screen.getByText("Membre depuis janvier 2026")).toBeTruthy();
        await userEvent.click(screen.getByRole("button", { name: /Présentez-vous/ }));
        expect(onEdit).toHaveBeenCalled();
    });

    it("affiche le niveau des compétences de façon accessible", () => {
        render(<SkillsSection skills={[skill("Python", "expert"), skill("Go", "learning")]} isOwner={false} onEdit={() => {}} />);
        expect(screen.getByText("Python")).toBeTruthy();
        expect(screen.getByLabelText("Expert")).toBeTruthy();
        expect(screen.getByLabelText("En apprentissage")).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Gérer les compétences" })).toBeNull();
    });

    it("n'affiche les boutons d'édition qu'au propriétaire", () => {
        const props = { items: [experience], onAdd: () => {}, onEdit: () => {}, onReorder: () => {} };
        const { rerender } = render(<ExperienceSection {...props} isOwner={false} />);
        expect(screen.getByText("Actuel")).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Ajouter une expérience" })).toBeNull();

        rerender(<ExperienceSection {...props} isOwner />);
        expect(screen.getByRole("button", { name: "Ajouter une expérience" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Modifier Développeuse API" })).toBeTruthy();
    });
});
