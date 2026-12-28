// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import userEvent from "@testing-library/user-event";

import type { Post } from "../types";
import { PostCard } from "./PostCard";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/home" }));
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
const show = (value: Post, onChange = vi.fn()) => { render(<QueryClientProvider client={new QueryClient()}><PostCard post={value} onChange={onChange} onDelete={vi.fn()} /></QueryClientProvider>); return onChange; };

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const question = { id: "q1", title: "Quel index ?", excerpt: "Ma requête est lente.", kind: "question", kind_label: "Question technique", code: "", collective: null,
    author: { id: "u1", username: "bob", display_name: "Bob K", avatar: null, headline: "", reputation: 120 }, technologies: [{ id: "t", name: "PostgreSQL", slug: "postgresql" }],
    score: 3, my_vote: 0, answers_count: 2, collaborators_count: 1, ecosystem_count: 0, views_count: 12, following: false, is_resolved: true, is_author: false, created_at: "2026-01-05T10:00:00Z" };
const job = { id: "j1", title: "Développeuse Django", summary: "Paiements.", contract_label: "CDI", location: "Goma", work_mode_label: "Hybride", domain_label: "Ingénierie logicielle",
    experience_label: "Confirmé", organization: { slug: "kivu-tech", name: "Kivu Tech", logo: null }, salary_min: 800, salary_max: null, currency: "USD", salary_period: "month",
    salary_negotiable: false, deadline: null, published_at: "2026-01-05T10:00:00Z", technologies: [], required_skills: ["Django"], status: "published", is_open: true, is_saved: false,
    my_application: null, applications_count: null };
const mission = { id: "m1", title: "Relier la boutique", summary: "Paiement.", category_label: "Prestation", domain_label: "Ingénierie logicielle", mode: "attribution", mode_label: "Attribution",
    work_mode_label: "Télétravail", location: "Goma", publisher: { kind: "member", name: "Bob K", handle: "bob", logo: null }, compensation_model: "fixed", compensation_label: "Prix fixe",
    amount: 1500, amount_max: null, currency: "USD", estimated_units: null, compensation_terms: "", proposal_deadline: null, technologies: [], skills: [], status: "open",
    proposals_count: 4, participants_count: 0, is_saved: false, can_manage: false, my_proposal: null };
const answer = (body: object) => vi.fn(async () => new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } }));

it("montre la question comme dans Questions : vote, état, suivi, sans J'aime ni commentaire", async () => {
    vi.stubGlobal("fetch", answer({ score: 4, my_vote: 1 }));
    const value = post({ kind: "question", question });
    const onChange = show(value);
    expect(screen.getByRole("link", { name: "Quel index ?" }).getAttribute("href")).toBe("/community/questions/q1");
    for (const text of ["Résolue", "#PostgreSQL", "Suivre", "2 réponses"]) expect(screen.getByText(text)).toBeTruthy();
    expect(screen.queryByText(/J'aime|Commentaire/)).toBeNull();
    expect(screen.getByText("signaler question bob")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: /Voter pour/ }));
    expect(onChange).toHaveBeenCalledWith({ ...value, question: { ...question, score: 4, my_vote: 1 } });
});

it("montre l'offre comme dans Emplois, au nom de l'organisation", () => {
    show(post({ kind: "job", author: { id: "o1", username: "", display_name: "Kivu Tech", avatar: null, headline: "" }, organization: { slug: "kivu-tech", name: "Kivu Tech" }, job }));
    expect(screen.getByRole("link", { name: /Consulter/ }).getAttribute("href")).toBe("/opportunites/emplois/j1");
    for (const text of ["Kivu Tech", "Rémunération", "Confirmé"]) expect(screen.getByText(text)).toBeTruthy();
    expect(screen.getByText("signaler job sans membre")).toBeTruthy();
});

it("montre la mission comme dans Missions, et l'enregistre partout", async () => {
    const fetched = answer({});
    vi.stubGlobal("fetch", fetched);
    const value = post({ kind: "mission", mission });
    const onChange = show(value);
    expect(screen.getByText("1 500 $")).toBeTruthy();
    expect(screen.getByText(/4 propositions/)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: /^Enregistrer/ }));
    expect(onChange).toHaveBeenCalledWith({ ...value, saved: true, job: null, mission: { ...mission, is_saved: true } });
    expect(String((fetched.mock.calls as unknown[][]).at(-1)?.[0])).toContain("/posts/p1/save/");
});

it("garde une ancienne question du fil avec ses commentaires", () => {
    show(post({ kind: "question", content: "Ancienne question", comments_count: 3 }));
    expect(screen.getByText("3 Commentaires")).toBeTruthy();
    expect(screen.getByText("Question technique")).toBeTruthy();
});
