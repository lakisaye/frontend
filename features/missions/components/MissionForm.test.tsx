// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

import type { Mission } from "../types";
import { MissionForm } from "./MissionForm";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/components/opportunities/OpportunitiesShell", () => ({ OpportunitiesShell: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
vi.mock("@/features/technologies", () => ({ TechnologyPicker: () => null }));
vi.mock("@/features/auth/components/SessionProvider", () => ({ useSession: () => ({ user: { username: "ada", display: "Ada" } }) }));

const service = vi.hoisted(() => ({ updateMission: vi.fn() }));
vi.mock("../services/missions-service", async (original) => ({ ...(await original<object>()), updateMission: service.updateMission }));

afterEach(cleanup);

const mission = {
    id: "m1", title: "Intégrer Mobile Money", publisher: { kind: "member", name: "Ada", handle: "ada" }, category: "service",
    domain: "software", mode: "attribution", participation_format: "individual", max_team_size: null, max_participants: null,
    summary: "Un résumé assez long.", description: "Une description assez longue pour passer la vérification.", objectives: "",
    problem: "", specifications: "", deliverables: ["Code source"], acceptance_criteria: [], conditions: "", location: "Goma",
    work_mode: "remote", experience_level: "any", technologies: [], skills: [], compensation_model: "fixed", amount: 1500,
    amount_max: null, currency: "USD", estimated_units: null, compensation_terms: "", milestones: [], prizes: [], start_date: null,
    proposal_deadline: "2026-01-05", delivery_deadline: null, estimated_duration: "", status: "open", can_manage: true,
    updated_at: "2026-12-28T10:00:00Z", locked_fields: ["title", "mode", "amount", "deliverables"], can_delete: false,
} as unknown as Mission;

describe("MissionForm", () => {
    it("grise les conditions déjà répondues et envoie la version affichée", async () => {
        const { missionQuery } = await import("../queries");
        const { publishableOrganizationsQuery } = await import("@/features/opportunities/queries");
        const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
        client.setQueryData(missionQuery("m1").queryKey, mission);
        client.setQueryData(publishableOrganizationsQuery().queryKey, []);
        service.updateMission.mockResolvedValue(mission);
        render(<QueryClientProvider client={client}><MissionForm id="m1" /></QueryClientProvider>);

        expect(screen.getByDisplayValue("Intégrer Mobile Money").matches(":disabled")).toBe(true);
        expect(screen.getByDisplayValue("Un résumé assez long.").matches(":disabled")).toBe(false);
        expect(screen.getByText(/Des membres ont répondu/)).toBeTruthy();

        const user = userEvent.setup();
        for (let step = 0; step < 3; step++) await user.click(screen.getByRole("button", { name: /Suivant/ }));
        expect(screen.getByDisplayValue("1500").matches(":disabled")).toBe(true);
        // Date limite passée mais inchangée : le reste s'enregistre.
        for (let step = 0; step < 2; step++) await user.click(screen.getByRole("button", { name: /Suivant/ }));
        await user.click(screen.getByRole("button", { name: "Enregistrer les modifications" }));
        await waitFor(() => expect(service.updateMission).toHaveBeenCalled());
        const sent = service.updateMission.mock.calls[0][1];
        expect(sent.version).toBe(mission.updated_at);
        expect(sent.status).toBeUndefined();
    });
});
