// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import type { Achievement, Certification, Experience, GeneralSkill, KeySkill, Profile, ProfileSkill } from "../types";
import { AboutSection, AchievementsSection, CertificationsSection, ExperienceSection, GeneralSkillsSection, KeySkillsOverview, SkillsSection } from "./ProfileSections";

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
            bio: "", is_owner: true, company: "", location: "", it_domains: [],
            user: { id: "u", username: "ada", display_name: "ada", date_joined: "2026-01-15T10:00:00Z" },
        } as unknown as Profile;
        render(<AboutSection profile={profile} onEdit={onEdit} />);
        expect(screen.getByText("Membre depuis janvier 2026")).toBeTruthy();
        await userEvent.click(screen.getByRole("button", { name: /Présentez-vous/ }));
        expect(onEdit).toHaveBeenCalled();
    });

    it("affiche les domaines d'un informaticien dans la présentation", () => {
        const profile = {
            bio: "Admin réseaux.", is_owner: false, company: "", location: "", it_domains: ["networks", "cybersecurity"],
            user: { id: "u", username: "ada", display_name: "ada", date_joined: "2026-01-15T10:00:00Z" },
        } as unknown as Profile;
        render(<AboutSection profile={profile} onEdit={() => {}} />);
        expect(screen.getByText("Réseaux & télécoms · Cybersécurité")).toBeTruthy();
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

describe("compétences générales et réalisations", () => {
    const generalSkill: GeneralSkill = {
        id: "g1", name: "Gestion de projet", category: "management", category_label: "Gestion & management",
        level: 4, level_label: "Avancé", description: "Pilotage agile d'équipes.",
    };
    const achievement: Achievement = {
        id: "a1", kind: "award", kind_label: "Distinction", title: "1er prix Hackathon Kinshasa",
        issuer: "Orange Digital Center", year: 2024, url: "https://example.com/prix", description: "",
    };
    const noop = () => {};

    it("affiche une compétence générale avec sa catégorie et son niveau", () => {
        render(<GeneralSkillsSection items={[generalSkill]} isOwner={false} onAdd={noop} onEdit={noop} onReorder={noop} />);
        expect(screen.getByRole("heading", { name: "Compétences générales" })).toBeTruthy();
        expect(screen.getByText("Gestion & management")).toBeTruthy();
        expect(screen.getByText("Avancé")).toBeTruthy();
        expect(screen.queryByRole("button", { name: /Modifier/ })).toBeNull();
    });

    it("affiche une réalisation avec son organisme, son année et sa preuve", () => {
        render(<AchievementsSection items={[achievement]} isOwner={false} onAdd={noop} onEdit={noop} onReorder={noop} />);
        expect(screen.getByText("1er prix Hackathon Kinshasa")).toBeTruthy();
        expect(screen.getByText(/Orange Digital Center/)).toBeTruthy();
        expect(screen.getByText("2024")).toBeTruthy();
        expect(screen.getByRole("link", { name: /Voir la preuve/ }).getAttribute("href")).toBe("https://example.com/prix");
    });

    it("masque les blocs vides aux visiteurs et invite le propriétaire à les remplir", async () => {
        const { container } = render(
            <><GeneralSkillsSection items={[]} isOwner={false} onAdd={noop} onEdit={noop} onReorder={noop} />
                <AchievementsSection items={[]} isOwner={false} onAdd={noop} onEdit={noop} onReorder={noop} /></>,
        );
        expect(container.innerHTML).toBe("");
        cleanup();

        const onAdd = vi.fn();
        render(<AchievementsSection items={[]} isOwner onAdd={onAdd} onEdit={noop} onReorder={noop} />);
        await userEvent.click(screen.getByRole("button", { name: "Ajouter une réalisation" }));
        expect(onAdd).toHaveBeenCalledOnce();
    });
});

describe("certifications et formations complémentaires", () => {
    const noop = () => {};
    const cert = (overrides: Partial<Certification>): Certification => ({
        id: "c1", kind: "certification", kind_label: "Certification", name: "AWS Certified Solutions Architect",
        issuer: "Amazon Web Services", issued_on: "2021-05-01", expires_on: "2024-05-01", is_expired: true,
        credential_id: "AWS-123", credential_url: "https://aws.example/verify", description: "", ...overrides,
    });

    it("signale une certification expirée et propose de la vérifier", () => {
        render(<CertificationsSection items={[cert({})]} isOwner={false} onAdd={noop} onEdit={noop} onReorder={noop} />);
        expect(screen.getByText("Expirée")).toBeTruthy();
        expect(screen.getByText(/Obtenue en mai 2021 · a expiré en mai 2024/)).toBeTruthy();
        expect(screen.getByText("AWS-123")).toBeTruthy();
        expect(screen.getByRole("link", { name: /Vérifier la certification/ }).getAttribute("href")).toBe("https://aws.example/verify");
    });

    it("présente une formation complémentaire sans expiration", () => {
        render(<CertificationsSection isOwner={false} onAdd={noop} onEdit={noop} onReorder={noop}
            items={[cert({ kind: "course", kind_label: "Formation complémentaire", name: "Bootcamp React", issuer: "Kadea",
                expires_on: null, is_expired: false, credential_id: "", credential_url: "" })]} />);
        expect(screen.getByText(/Formation complémentaire/)).toBeTruthy();
        expect(screen.getByText(/Suivie en mai 2021/)).toBeTruthy();
        expect(screen.queryByText("Expirée")).toBeNull();
    });
});

describe("compétences clés", () => {
    const keySkill = (name: string, description = ""): KeySkill => ({ id: name, name, description });

    it("résume les compétences clés dans la vue d'ensemble et mène au détail", async () => {
        const onOpen = vi.fn();
        render(<KeySkillsOverview isOwner={false} onAdd={() => {}} onOpen={onOpen}
            items={[keySkill("Architecture d'API", "Conception REST et GraphQL."), keySkill("Pédagogie")]} />);
        expect(screen.getByRole("heading", { name: "Compétences clés" })).toBeTruthy();
        expect(screen.getByText("Architecture d'API")).toBeTruthy();
        expect(screen.getByText("Conception REST et GraphQL.")).toBeTruthy();
        await userEvent.click(screen.getByRole("button", { name: "Voir le détail" }));
        expect(onOpen).toHaveBeenCalledOnce();
    });

    it("n'affiche rien à un visiteur sans compétence clé, invite le propriétaire", async () => {
        const { container } = render(<KeySkillsOverview items={[]} isOwner={false} onAdd={() => {}} onOpen={() => {}} />);
        expect(container.innerHTML).toBe("");
        cleanup();
        const onAdd = vi.fn();
        render(<KeySkillsOverview items={[]} isOwner onAdd={onAdd} onOpen={() => {}} />);
        await userEvent.click(screen.getByRole("button", { name: /Mettez en avant vos points forts/ }));
        expect(onAdd).toHaveBeenCalledOnce();
    });
});
