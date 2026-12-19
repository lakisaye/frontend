// @vitest-environment jsdom
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DatePicker } from "./DatePicker";

afterEach(cleanup);

function Harness({ mode, initial = "", min, clearLabel }: {
    mode: "month" | "year"; initial?: string; min?: string; clearLabel?: string;
}) {
    const [value, setValue] = useState(initial);
    return (
        <>
            <label htmlFor="d">Date</label>
            <DatePicker id="d" mode={mode} value={value} onChange={setValue} placeholder="Choisir" min={min} clearLabel={clearLabel} />
            <output>{value || "vide"}</output>
        </>
    );
}

describe("DatePicker", () => {
    it("choisit un mois au format AAAA-MM et l'affiche en toutes lettres", async () => {
        const user = userEvent.setup();
        render(<Harness mode="month" initial="2022-03" />);
        const trigger = screen.getByRole("button", { name: "Date" });
        expect(trigger.textContent).toContain("mars 2022");

        await user.click(trigger);
        await user.click(screen.getByRole("button", { name: "Année précédente" }));
        await user.click(await screen.findByRole("button", { name: "juin 2021" }));
        expect(screen.getByRole("status").textContent).toBe("2021-06");
    });

    it("choisit une année, respecte la borne minimale et peut vider la valeur", async () => {
        const user = userEvent.setup();
        render(<Harness mode="year" initial="2021" min="2019" clearLabel="En cours" />);

        await user.click(screen.getByRole("button", { name: "Date" }));
        expect((await screen.findByRole("button", { name: "2018" })).hasAttribute("disabled")).toBe(true);
        await user.click(screen.getByRole("button", { name: "2020" }));
        expect(screen.getByRole("status").textContent).toBe("2020");

        await user.click(screen.getByRole("button", { name: "Date" }));
        await user.click(await screen.findByRole("button", { name: "En cours" }));
        expect(screen.getByRole("status").textContent).toBe("vide");
    });
});
