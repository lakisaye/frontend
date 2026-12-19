// @vitest-environment jsdom
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";

afterEach(cleanup);

function Dossier() {
    const [open, setOpen] = useState(false);
    return (
        <Collapsible open={open} onOpenChange={setOpen} render={<article />}>
            <p>Candidature</p>
            <CollapsibleContent><p>CV et lettre</p></CollapsibleContent>
            <CollapsibleTrigger>{open ? "Masquer mon dossier" : "Voir mon dossier"}</CollapsibleTrigger>
        </Collapsible>
    );
}

describe("Collapsible (shadcn)", () => {
    it("rend la racine dans l'élément fourni et pilote le panneau depuis le déclencheur", async () => {
        const user = userEvent.setup();
        const { container } = render(<Dossier />);
        expect(container.querySelector("article")).toBeTruthy();

        const trigger = screen.getByRole("button", { name: "Voir mon dossier" });
        expect(trigger.getAttribute("aria-expanded")).toBe("false");
        expect(screen.queryByText("CV et lettre")).toBeNull();

        await user.click(trigger);
        expect(screen.getByRole("button", { name: "Masquer mon dossier" }).getAttribute("aria-expanded")).toBe("true");
        expect(screen.getByText("CV et lettre")).toBeTruthy();
    });
});
