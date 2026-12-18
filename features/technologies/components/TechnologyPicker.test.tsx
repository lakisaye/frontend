// @vitest-environment jsdom
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

import { TechnologyPicker, type SelectedTechnology } from "./TechnologyPicker";

const CATALOG = [
    { id: "1", name: "Django", slug: "django" },
    { id: "2", name: "Django REST Framework", slug: "drf" },
    { id: "3", name: "Flutter", slug: "flutter" },
].map((t) => ({
    ...t,
    kind: "framework",
    kind_label: "Framework",
    description: "",
    website: "",
    category: { id: "c", name: "Backend", slug: "backend" },
}));

/** Simule GET /api/v1/technologies/?search=... */
function mockCatalogApi() {
    const fetchMock = vi.fn(async (input: URL | string) => {
        const search = new URL(String(input)).searchParams.get("search")?.toLowerCase() ?? "";
        const results = CATALOG.filter((t) => t.name.toLowerCase().includes(search));
        return new Response(JSON.stringify({ count: results.length, next: null, previous: null, results }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    });
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
}

function Harness({ initial = [], max }: { initial?: SelectedTechnology[]; max?: number }) {
    const [value, setValue] = useState<SelectedTechnology[]>(initial);
    // Cache neuf à chaque test : aucune recherche ne fuit d'un test à l'autre.
    const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
    return (
        <QueryClientProvider client={queryClient}>
            <TechnologyPicker value={value} onChange={setValue} max={max} />
            <output data-testid="value">{value.map((t) => t.slug).join(",")}</output>
        </QueryClientProvider>
    );
}

beforeEach(() => {
    mockCatalogApi();
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

describe("TechnologyPicker", () => {
    it("cherche dans le catalogue et ajoute une technologie au clic", async () => {
        const user = userEvent.setup();
        render(<Harness />);

        await user.type(screen.getByRole("combobox"), "djan");
        const option = await screen.findByRole("option", { name: /Django REST Framework/ });
        await user.click(option);

        expect(screen.getByTestId("value").textContent).toBe("drf");
        expect(screen.getByRole("button", { name: "Retirer Django REST Framework" })).toBeTruthy();
    });

    it("interroge le backend avec le texte saisi", async () => {
        const fetchMock = mockCatalogApi();
        const user = userEvent.setup();
        render(<Harness />);

        await user.type(screen.getByRole("combobox"), "flut");

        // Après l'anti-rebond, une seule requête part avec le texte complet.
        await waitFor(() => {
            const lastUrl = new URL(String(fetchMock.mock.calls.at(-1)?.[0]));
            expect(lastUrl.pathname).toBe("/api/v1/technologies/");
            expect(lastUrl.searchParams.get("search")).toBe("flut");
        });
        const searches = fetchMock.mock.calls.map((call) => new URL(String(call[0])).searchParams.get("search"));
        expect(searches).not.toContain("f");
        expect(searches).not.toContain("fl");
    });

    it("se pilote au clavier et retire la dernière avec Retour arrière", async () => {
        const user = userEvent.setup();
        render(<Harness />);
        const input = screen.getByRole("combobox");

        await user.type(input, "dj");
        await screen.findByRole("option", { name: /^Django REST Framework/ });
        await user.keyboard("{ArrowDown}{Enter}");
        expect(screen.getByTestId("value").textContent).toBe("drf");

        await user.keyboard("{Backspace}");
        expect(screen.getByTestId("value").textContent).toBe("");
    });

    it("n'affiche pas les technologies déjà sélectionnées", async () => {
        const user = userEvent.setup();
        render(<Harness initial={[{ id: "1", name: "Django", slug: "django" }]} />);

        await user.type(screen.getByRole("combobox"), "djan");

        // Le backend renvoie Django et DRF ; Django (déjà choisi) est masqué.
        await waitFor(() => {
            const options = screen.getAllByRole("option");
            expect(options).toHaveLength(1);
            expect(options[0].textContent).toContain("Django REST Framework");
        });
    });

    it("bloque la saisie quand la limite est atteinte", async () => {
        render(<Harness max={1} initial={[{ id: "3", name: "Flutter", slug: "flutter" }]} />);

        await waitFor(() => {
            expect((screen.getByRole("combobox") as HTMLInputElement).disabled).toBe(true);
        });
        expect(screen.getByText("(1/1)")).toBeTruthy();
    });

    it("dans une fenêtre, Échap referme la liste sans fermer la fenêtre", async () => {
        const user = userEvent.setup();
        function InDialog() {
            const [value, setValue] = useState<SelectedTechnology[]>([]);
            const [open, setOpen] = useState(true);
            const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
            return (
                <QueryClientProvider client={queryClient}>
                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogContent>
                            <DialogTitle>Compétences</DialogTitle>
                            <TechnologyPicker value={value} onChange={setValue} />
                        </DialogContent>
                    </Dialog>
                </QueryClientProvider>
            );
        }
        render(<InDialog />);

        await user.type(screen.getByRole("combobox"), "flu");
        await screen.findByRole("option", { name: /Flutter/ });
        await user.keyboard("{Escape}");

        await waitFor(() => expect(screen.queryByRole("option")).toBeNull());
        expect(screen.getByRole("dialog", { name: "Compétences" })).toBeTruthy();
    });
});
