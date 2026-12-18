// @vitest-environment jsdom
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { OptionSelect } from "@/components/shared/OptionSelect";

import { Modal } from "./Modal";

afterEach(cleanup);

function Interview({ onClose }: { onClose: () => void }) {
    const [kind, setKind] = useState("video");
    return (
        <Modal title="Programmer un entretien" subtitle="Ada Lovelace" width="max-w-lg" onClose={onClose}>
            <OptionSelect aria-label="Type d'entretien" value={kind} onValueChange={setKind}>
                <option value="video">Visioconférence</option>
                <option value="onsite">Sur place</option>
            </OptionSelect>
        </Modal>
    );
}

describe("Modal (opportunités)", () => {
    it("est une fenêtre nommée par son titre, avec son sous-titre", () => {
        render(<Interview onClose={() => {}} />);
        expect(screen.getByRole("dialog", { name: "Programmer un entretien" })).toBeTruthy();
        expect(screen.getByText("Ada Lovelace")).toBeTruthy();
    });

    it("laisse choisir dans une liste déroulante, et Échap ne referme que la liste", async () => {
        const onClose = vi.fn();
        const user = userEvent.setup();
        render(<Interview onClose={onClose} />);

        await user.click(screen.getByRole("combobox", { name: "Type d'entretien" }));
        await user.keyboard("{Escape}");
        await waitFor(() => expect(screen.queryByRole("option")).toBeNull());
        expect(onClose).not.toHaveBeenCalled();

        await user.click(screen.getByRole("combobox", { name: "Type d'entretien" }));
        await user.click(await screen.findByRole("option", { name: "Sur place" }));
        await waitFor(() => expect(screen.getByRole("combobox", { name: "Type d'entretien" }).textContent).toBe("Sur place"));
    });

    it("se ferme avec le bouton Fermer et avec Échap", async () => {
        const onClose = vi.fn();
        const user = userEvent.setup();
        render(<Interview onClose={onClose} />);

        await user.click(screen.getByRole("button", { name: "Fermer" }));
        expect(onClose).toHaveBeenCalledTimes(1);

        await user.keyboard("{Escape}");
        expect(onClose).toHaveBeenCalledTimes(2);
    });
});
