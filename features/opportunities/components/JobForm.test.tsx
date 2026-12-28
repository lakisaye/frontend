// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

import type { Job } from "../types";
import { JobForm } from "./JobForm";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/components/opportunities/OpportunitiesShell", () => ({ OpportunitiesShell: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
vi.mock("@/features/technologies", () => ({ TechnologyPicker: () => null }));

const service = vi.hoisted(() => ({ updateJob: vi.fn() }));
vi.mock("../services/jobs-service", async (original) => ({ ...(await original<object>()), updateJob: service.updateJob }));

afterEach(cleanup);

const job = {
    id: "j1", title: "Développeuse Django", organization: { name: "Kivu Tech", slug: "kivu", url: "/organizations/kivu" },
    department: "", domain: "software", positions_count: 1, location: "Goma", contract_type: "cdi", work_mode: "hybrid",
    working_time: "full_time", contract_duration: "", start_date: null, salary_min: null, salary_max: null, currency: "XAF",
    salary_period: "month", salary_negotiable: false, benefits: [], summary: "Un résumé assez long.",
    description: "Une description assez longue pour passer la vérification.", responsibilities: [], objectives: [], daily_tasks: [],
    experience_level: "any", education: "", sought_profile: "", technologies: [], required_skills: [], optional_skills: [],
    languages: [], certifications: [], require_cv: true, require_cover_letter: false, require_portfolio: false,
    other_documents: [], questions: ["Pourquoi nous ?"], deadline: null, status: "published", can_manage: true,
    updated_at: "2026-12-28T10:00:00Z", locked_fields: ["title", "location", "questions", "require_cv"], can_delete: false, events: [],
} as unknown as Job;


describe("JobForm", () => {
    it("grise les conditions déjà répondues et envoie la version affichée", async () => {
        const { jobQuery, publishableOrganizationsQuery } = await import("../queries");
        const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
        client.setQueryData(jobQuery("j1").queryKey, job);
        client.setQueryData(publishableOrganizationsQuery().queryKey, []);
        service.updateJob.mockResolvedValue(job);
        render(<QueryClientProvider client={client}><JobForm id="j1" /></QueryClientProvider>);

        const title = screen.getByDisplayValue("Développeuse Django") as HTMLInputElement;
        expect(title.matches(":disabled")).toBe(true);
        expect((screen.getByRole("spinbutton") as HTMLInputElement).matches(":disabled")).toBe(false);
        expect(screen.getByText(/Des candidats ont répondu/)).toBeTruthy();

        const user = userEvent.setup();
        for (let step = 0; step < 4; step++) await user.click(screen.getByRole("button", { name: /Suivant/ }));
        expect(screen.queryByRole("button", { name: "Supprimer la question 1" })).toBeNull();
        await user.click(screen.getByRole("button", { name: /Suivant/ }));
        await user.click(screen.getByRole("button", { name: "Enregistrer les modifications" }));
        await waitFor(() => expect(service.updateJob).toHaveBeenCalled());
        const sent = service.updateJob.mock.calls[0][1];
        expect(sent.version).toBe(job.updated_at);
        // Modifier ne republie ni ne clôture.
        expect(sent.status).toBeUndefined();
    });
});
