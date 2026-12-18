// @vitest-environment jsdom
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { MemberSearch } from "./Teams";

const MEMBERS = [
    { id: "1", username: "ada", display_name: "Ada Lovelace", avatar: null, headline: "Backend" },
    { id: "2", username: "adam", display_name: "Adam Kabila", avatar: null, headline: "" },
    { id: "3", username: "bob", display_name: "Bob Mukendi", avatar: null, headline: "" },
];

/** Simule GET /api/v1/social/members/?search=... */
beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn(async (input: URL | string) => {
        const search = new URL(String(input)).searchParams.get("search")?.toLowerCase() ?? "";
        const results = MEMBERS.filter((m) => m.username.includes(search) || m.display_name.toLowerCase().includes(search));
        return new Response(JSON.stringify({ count: results.length, next: null, previous: null, results }), {
            status: 200, headers: { "Content-Type": "application/json" },
        });
    }));
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

function Harness({ exclude = [] }: { exclude?: string[] }) {
    const [value, setValue] = useState("");
    const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
    return (
        <QueryClientProvider client={queryClient}>
            <MemberSearch value={value} onChange={setValue} exclude={exclude} />
            <output data-testid="value">{value}</output>
        </QueryClientProvider>
    );
}

describe("MemberSearch (invitation dans une équipe)", () => {
    it("propose les membres de l'annuaire et remplit le nom d'utilisateur au choix", async () => {
        const user = userEvent.setup();
        render(<Harness />);

        await user.type(screen.getByRole("combobox", { name: "Inviter un membre" }), "ada");
        await user.click(await screen.findByRole("option", { name: /Ada Lovelace/ }));

        expect(screen.getByTestId("value").textContent).toBe("ada");
    });

    it("se pilote au clavier et exclut les membres déjà dans l'équipe", async () => {
        const user = userEvent.setup();
        render(<Harness exclude={["ada"]} />);

        await user.type(screen.getByRole("combobox", { name: "Inviter un membre" }), "ad");
        const options = await screen.findAllByRole("option");
        expect(options.map((o) => o.textContent)).toEqual([expect.stringContaining("Adam Kabila")]);

        await user.keyboard("{ArrowDown}{Enter}");
        expect(screen.getByTestId("value").textContent).toBe("adam");
    });

    it("garde la saisie libre d'un nom d'utilisateur", async () => {
        const user = userEvent.setup();
        render(<Harness />);
        await user.type(screen.getByRole("combobox", { name: "Inviter un membre" }), "@inconnu");
        expect(screen.getByTestId("value").textContent).toBe("@inconnu");
    });
});
