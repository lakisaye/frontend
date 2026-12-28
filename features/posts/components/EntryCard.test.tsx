// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import type { Post } from "../types";
import { PostCard } from "./PostCard";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/features/auth/components/SessionProvider", () => ({ useSession: () => ({ status: "authenticated", user: { username: "ada" } }) }));
vi.mock("@/components/shared/ConfirmDialog", () => ({ useConfirm: () => async () => true }));
vi.mock("@/features/moderation", () => ({
    SafetyItems: () => null,
    SafetyMenu: ({ target }: { target: { type: string; author?: { username: string } } }) => <span>{`signaler ${target.type} ${target.author?.username ?? "sans membre"}`}</span>,
}));

const post = (extra: object) => ({
    id: "p1", kind: "classic", content: "Texte", content_json: {}, code: "", images: [], hashtags: [], likes_count: 0, comments_count: 0, liked: false, saved: false,
    is_author: false, project: null, api: null, organization: null, question: null, job: null, mission: null, created_at: "2026-01-05T10:00:00Z", edited_at: null,
    author: { id: "u1", username: "bob", display_name: "Bob K", avatar: null, headline: "" }, ...extra,
}) as unknown as Post;
const show = (value: Post, onChange = vi.fn()) => { render(<PostCard post={value} onChange={onChange} onDelete={vi.fn()} />); return onChange; };

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("mène à la question, sans commentaire ni J'aime en double", () => {
    show(post({ kind: "question", question: { id: "q1", title: "Quel index ?", excerpt: "Ma requête est lente.", kind: "question", kind_label: "Question technique",
        technologies: [{ id: "t", name: "PostgreSQL" }], answers_count: 2, is_resolved: true } }));
    expect(screen.getByRole("link", { name: /Répondre/ }).getAttribute("href")).toBe("/community/questions/q1");
    expect(screen.getByText("2 réponses")).toBeTruthy();
    expect(screen.getByText("Résolue")).toBeTruthy();
    expect(screen.getByText("PostgreSQL")).toBeTruthy();
    expect(screen.queryByText(/J'aime|Commentaire/)).toBeNull();
    expect(screen.getByText("signaler question bob")).toBeTruthy();
});

it("présente l'offre au nom de l'organisation et tait un salaire absent", () => {
    show(post({ kind: "job", author: { id: "o1", username: "", display_name: "Kivu Tech", avatar: null, headline: "" }, organization: { slug: "kivu-tech", name: "Kivu Tech" },
        job: { id: "j1", title: "Développeuse Django", summary: "Paiements.", contract_label: "CDI", location: "Goma", work_mode_label: "Hybride", salary_min: null,
            salary_max: null, currency: "XAF", salary_period: "month", salary_negotiable: false, deadline: null, technologies: [] } }));
    expect(screen.getByRole("link", { name: "Kivu Tech" }).getAttribute("href")).toBe("/organizations/kivu-tech");
    expect(screen.getByRole("link", { name: /Voir l'offre/ }).getAttribute("href")).toBe("/opportunites/emplois/j1");
    expect(screen.queryByText(/Selon profil/)).toBeNull();
    expect(screen.queryByText(/@/)).toBeNull();
    expect(screen.getByText("signaler job sans membre")).toBeTruthy();
});

it("enregistre la mission depuis sa carte", async () => {
    const fetched = vi.fn(async () => new Response(JSON.stringify({}), { status: 200, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetched);
    const value = post({ kind: "mission", mission: { id: "m1", title: "Relier la boutique", summary: "Paiement.", mode: "attribution", mode_label: "Attribution",
        compensation_model: "fixed", compensation_label: "Prix fixe", amount: 1500, amount_max: null, currency: "USD", estimated_units: null, compensation_terms: "",
        proposal_deadline: null, delivery_deadline: null, technologies: [] } });
    const onChange = show(value);
    expect(screen.getByText("1 500 $")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onChange).toHaveBeenCalledWith({ ...value, saved: true });
    expect(String((fetched.mock.calls as unknown[][]).at(-1)?.[0])).toContain("/posts/p1/save/");
});

it("garde une ancienne question du fil avec ses commentaires", () => {
    show(post({ kind: "question", content: "Ancienne question", comments_count: 3 }));
    expect(screen.getByText("3 Commentaires")).toBeTruthy();
    expect(screen.getByText("Question technique")).toBeTruthy();
});
