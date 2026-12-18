// @vitest-environment jsdom
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { OptionSelect } from "./OptionSelect";

afterEach(cleanup);

const DOMAINS = [{ value: "web", label: "Web" }, { value: "mobile", label: "Mobile" }];

function Filter({ authed = false }: { authed?: boolean }) {
    const [domain, setDomain] = useState("");
    return (
        <>
            <OptionSelect aria-label="Domaine" value={domain} onValueChange={setDomain}>
                <option value="">Tous domaines</option>
                {DOMAINS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                {authed && <option value="mine">Mes domaines</option>}
            </OptionSelect>
            <p>valeur : [{domain}]</p>
        </>
    );
}

describe("OptionSelect", () => {
    it("affiche le libellé de l'option vide sélectionnée", () => {
        render(<Filter />);
        expect(screen.getByRole("combobox", { name: "Domaine" }).textContent).toContain("Tous domaines");
    });

    it("choisit une option à la souris et affiche son libellé", async () => {
        render(<Filter />);
        await userEvent.click(screen.getByRole("combobox", { name: "Domaine" }));
        await userEvent.click(await screen.findByRole("option", { name: "Mobile" }));
        expect(screen.getByText("valeur : [mobile]")).toBeTruthy();
        await waitFor(() => expect(screen.getByRole("combobox", { name: "Domaine" }).textContent).toContain("Mobile"));
    });

    it("revient sur l'option à valeur vide", async () => {
        render(<Filter />);
        await userEvent.click(screen.getByRole("combobox", { name: "Domaine" }));
        await userEvent.click(await screen.findByRole("option", { name: "Web" }));
        await userEvent.click(screen.getByRole("combobox", { name: "Domaine" }));
        await userEvent.click(await screen.findByRole("option", { name: "Tous domaines" }));
        expect(screen.getByText("valeur : []")).toBeTruthy();
    });

    it("ignore les options conditionnelles fausses et lit le texte d'une option sans value", async () => {
        function Lang() {
            const [lang, setLang] = useState("Python");
            return (
                <OptionSelect aria-label="Langage" value={lang} onValueChange={setLang}>
                    {["Python", "Go"].map((l) => <option key={l}>{l}</option>)}
                    {false && <option value="x">X</option>}
                </OptionSelect>
            );
        }
        render(<Lang />);
        await userEvent.click(screen.getByRole("combobox", { name: "Langage" }));
        const options = await screen.findAllByRole("option");
        expect(options.map((o) => o.textContent)).toEqual(["Python", "Go"]);
    });

    it("garde l'option ajoutée sous condition", async () => {
        render(<Filter authed />);
        await userEvent.click(screen.getByRole("combobox", { name: "Domaine" }));
        expect(await screen.findByRole("option", { name: "Mes domaines" })).toBeTruthy();
    });
});

describe("OptionSelect — déclencheur", () => {
    it("n'ajoute aucun texte parasite au libellé (chevron purement graphique)", () => {
        render(<Filter />);
        expect(screen.getByRole("combobox", { name: "Domaine" }).textContent).toBe("Tous domaines");
    });
});
