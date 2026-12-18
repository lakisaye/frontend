// @vitest-environment jsdom
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Tabs, TabsList, TabsTrigger } from "./tabs";

afterEach(cleanup);

function Filters({ onSubmit = () => {} }: { onSubmit?: () => void }) {
    const [value, setValue] = useState("all");
    return (
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
            <Tabs value={value} onValueChange={(v) => setValue(v as string)}>
                <TabsList variant="primary" aria-label="Filtres">
                    <TabsTrigger value="all">Toutes</TabsTrigger>
                    <TabsTrigger value="mine">Les miennes</TabsTrigger>
                    <TabsTrigger value="saved">Enregistrées</TabsTrigger>
                </TabsList>
            </Tabs>
            <p>valeur : {value}</p>
        </form>
    );
}

describe("Tabs (variantes Lakisaye)", () => {
    it("expose une liste d'onglets accessible avec l'onglet actif stylé", () => {
        render(<Filters />);
        expect(screen.getByRole("tablist", { name: "Filtres" }).getAttribute("data-variant")).toBe("primary");
        const active = screen.getByRole("tab", { name: "Toutes" });
        expect(active.getAttribute("aria-selected")).toBe("true");
        expect(active.className).toContain("data-active:bg-blue-700");
        expect(screen.getByRole("tab", { name: "Les miennes" }).getAttribute("aria-selected")).toBe("false");
    });

    it("change d'onglet au clic sans soumettre le formulaire parent", async () => {
        const onSubmit = vi.fn();
        render(<Filters onSubmit={onSubmit} />);
        await userEvent.click(screen.getByRole("tab", { name: "Les miennes" }));
        expect(screen.getByText("valeur : mine")).toBeTruthy();
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it("se parcourt au clavier avec les flèches", async () => {
        render(<Filters />);
        await userEvent.click(screen.getByRole("tab", { name: "Toutes" }));
        await userEvent.keyboard("{ArrowRight}");
        expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Les miennes" }));
        await userEvent.keyboard("{End}");
        expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Enregistrées" }));
        await userEvent.keyboard("{Enter}");
        expect(screen.getByText("valeur : saved")).toBeTruthy();
    });
});
