// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import type { Mission } from "../types";
import { Questions } from "./Questions";

vi.mock("@/features/apis/components/shared", () => ({ useLoginGuard: () => () => true }));
vi.mock("@/components/shared/ConfirmDialog", () => ({ useConfirm: () => async () => true }));

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
let question: Record<string, unknown>;
let sent: { answer: string; previous: string }[];

beforeEach(() => {
    sent = [];
    question = { id: "q1", author: { kind: "member", name: "Zola", handle: "zola", logo: null, headline: "", url: "/u/zola" }, body: "À distance ?",
        answer: "", answered_at: null, answer_edited_at: null, created_at: "2026-01-05T10:00:00Z", can_delete: false };
    vi.stubGlobal("fetch", vi.fn(async (input: URL | string, init?: RequestInit) => {
        if (!String(input).includes("/answer/")) return json([question]);
        const body = JSON.parse(String(init?.body));
        sent.push(body);
        if (!question.answer) {
            // Un autre gestionnaire a répondu pendant la saisie.
            question = { ...question, answer: "Oui, entièrement.", answered_at: "2026-01-06T10:00:00Z" };
            return json({ detail: ["Un autre gestionnaire vient de répondre."] }, 400);
        }
        question = { ...question, answer: body.answer, answer_edited_at: "2026-01-07T10:00:00Z" };
        return json(question);
    }));
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

it("montre la réponse d'un autre gestionnaire avant de la remplacer, sans perdre la saisie", async () => {
    const user = userEvent.setup();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><Questions mission={{ id: "m1", status: "open", can_manage: true } as Mission} /></QueryClientProvider>);
    await user.type(await screen.findByLabelText("Votre réponse"), "Sur place.");
    await user.click(screen.getByRole("button", { name: "Répondre" }));
    expect(await screen.findByText(/Entre-temps, cette réponse a été publiée : Oui, entièrement\./)).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("Un autre gestionnaire vient de répondre.");
    expect(screen.getByLabelText<HTMLTextAreaElement>("Votre réponse").value).toBe("Sur place.");
    await user.click(screen.getByRole("button", { name: "Répondre" }));
    expect(await screen.findByText(/modifiée le/)).toBeTruthy();
    expect(sent).toEqual([{ answer: "Sur place.", previous: "" }, { answer: "Sur place.", previous: "Oui, entièrement." }]);
});
