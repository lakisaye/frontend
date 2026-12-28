// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { awaitsResults } from "../constants";
import type { Mission } from "../types";
import { CompetitionManagement } from "./CompetitionManagement";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams() }));
vi.mock("@/components/shared/ConfirmDialog", () => ({ useConfirm: () => async () => true }));

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const mission = (extra: Partial<Mission> = {}) => ({ id: "m1", mode: "competition", status: "in_review", can_manage: true, can_decide: true,
    participation_format: "individual", prizes: [], currency: "USD", delivery_deadline: null, submissions_count: 1, ...extra }) as unknown as Mission;
let work: Record<string, unknown>;
let sent: { score: number | null; seen_at: string | null }[];

beforeEach(() => {
    sent = [];
    work = { id: "s1", title: "Mon travail", description: "Texte", repository_url: "", demo_url: "", design_url: "", files: [], author_name: "Zola",
        team_name: "", status: "submitted", status_label: "Soumise", score: null, comment: "", rank: null, evaluated_at: null, evaluated_by_name: "",
        created_at: "2026-01-05T10:00:00Z", updated_at: "2026-01-05T10:00:00Z", edited_by_name: "", edited_at: null, can_withdraw: false };
    vi.stubGlobal("fetch", vi.fn(async (input: URL | string, init?: RequestInit) => {
        const path = String(input);
        if (path.includes("/submissions/") && !path.includes("/evaluation/")) return json([work]);
        if (!path.includes("/evaluation/")) return json([]);
        const body = JSON.parse(String(init?.body));
        sent.push(body);
        if (!work.evaluated_at) {
            // Quelqu'un d'autre a évalué pendant la saisie.
            work = { ...work, status: "evaluated", score: 80, comment: "Solide.", evaluated_at: "2026-01-06T10:00:00Z", evaluated_by_name: "Awa" };
            return json({ detail: ["Un autre gestionnaire vient d'évaluer ce travail."] }, 400);
        }
        work = { ...work, score: body.score, evaluated_at: "2026-01-07T10:00:00Z", evaluated_by_name: "Moi" };
        return json(work);
    }));
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

function show(value: Mission) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><CompetitionManagement mission={value} onChanged={() => client.invalidateQueries()} /></QueryClientProvider>);
}

it("montre l'évaluation d'un autre gestionnaire avant de la remplacer, sans perdre la saisie", async () => {
    const user = userEvent.setup();
    show(mission());
    await user.type(await screen.findByLabelText(/Note \/100/), "30");
    await user.click(screen.getByRole("button", { name: "Enregistrer la note" }));
    expect(await screen.findByText(/Entre-temps, Awa a évalué ce travail/)).toBeTruthy();
    expect(screen.getByLabelText<HTMLInputElement>(/Note \/100/).value).toBe("30");
    await user.click(screen.getByRole("button", { name: "Enregistrer la note" }));
    expect(await screen.findByText("Évalué par Moi")).toBeTruthy();
    expect(screen.queryByText(/Entre-temps/)).toBeNull();
    expect(sent.map((s) => [s.score, s.seen_at])).toEqual([[30, null], [30, "2026-01-06T10:00:00Z"]]);
});

it("ne clôture pas avant la fin de la date de remise annoncée", async () => {
    show(mission({ status: "open", delivery_deadline: "2999-01-01" }));
    expect(await screen.findByText(/Vous pourrez clôturer après cette date/)).toBeTruthy();
    expect(screen.getByRole<HTMLButtonElement>("button", { name: /Clôturer et évaluer/ }).disabled).toBe(true);
});

it("ne propose ni évaluation ni publication à un gestionnaire qui concourt", async () => {
    show(mission({ can_decide: false }));
    expect(await screen.findByText("Mon travail")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Publier les résultats/ })).toBeNull();
    expect(screen.queryByLabelText(/Note \/100/)).toBeNull();
});

it("n'annule plus une compétition dont des travaux sont remis", () => {
    expect(awaitsResults(mission())).toBe(true);
    expect(awaitsResults(mission({ status: "open", delivery_deadline: "2020-01-01" }))).toBe(true);
    expect(awaitsResults(mission({ status: "open", delivery_deadline: "2020-01-01", submissions_count: 0 }))).toBe(false);
    expect(awaitsResults(mission({ status: "open", delivery_deadline: "2999-01-01" }))).toBe(false);
});
