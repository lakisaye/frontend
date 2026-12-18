// @vitest-environment jsdom
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Modal } from "@/components/forms/Modal";

import { ConfirmProvider, useConfirm, type ConfirmOptions } from "./ConfirmDialog";

afterEach(cleanup);

/** Bouton qui demande confirmation et affiche la réponse. */
function Asker(options: ConfirmOptions) {
    const confirm = useConfirm();
    const [answer, setAnswer] = useState("aucune");
    return (
        <>
            <button type="button" onClick={async () => setAnswer(String(await confirm(options)))}>Demander</button>
            <p>réponse : {answer}</p>
        </>
    );
}

function renderAsker(options: ConfirmOptions) {
    return render(<ConfirmProvider><Asker {...options} /></ConfirmProvider>);
}

describe("useConfirm", () => {
    it("résout true quand on confirme", async () => {
        renderAsker({ title: "Supprimer la mission ?", description: "Elle sera supprimée.", confirmLabel: "Supprimer", destructive: true });
        await userEvent.click(screen.getByRole("button", { name: "Demander" }));

        const dialog = await screen.findByRole("alertdialog");
        expect(dialog.textContent).toContain("Supprimer la mission ?");
        expect(dialog.textContent).toContain("Elle sera supprimée.");

        await userEvent.click(screen.getByRole("button", { name: "Supprimer" }));
        expect(await screen.findByText("réponse : true")).toBeTruthy();
        await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    });

    it("résout false avec Annuler ou Échap", async () => {
        renderAsker({ title: "Quitter l’équipe ?" });
        await userEvent.click(screen.getByRole("button", { name: "Demander" }));
        await userEvent.click(await screen.findByRole("button", { name: "Annuler" }));
        expect(await screen.findByText("réponse : false")).toBeTruthy();

        await userEvent.click(screen.getByRole("button", { name: "Demander" }));
        await screen.findByRole("alertdialog");
        await userEvent.keyboard("{Escape}");
        expect(await screen.findByText("réponse : false")).toBeTruthy();
    });

    it("refuse d'être utilisé hors du provider", () => {
        expect(() => render(<Asker title="x" />)).toThrow(/ConfirmProvider/);
    });
});

describe("Modal", () => {
    function Harness() {
        const [open, setOpen] = useState(true);
        return (
            <>
                <p>{open ? "ouverte" : "fermée"}</p>
                <Modal open={open} title="Modifier le profil" description="Vos informations publiques." onClose={() => setOpen(false)}>
                    <input aria-label="Nom" />
                </Modal>
            </>
        );
    }

    it("affiche titre, description et contenu, et se ferme avec Échap ou le bouton", async () => {
        render(<Harness />);
        const dialog = await screen.findByRole("dialog", { name: "Modifier le profil" });
        expect(dialog.textContent).toContain("Vos informations publiques.");
        expect(screen.getByLabelText("Nom")).toBeTruthy();

        await userEvent.keyboard("{Escape}");
        expect(await screen.findByText("fermée")).toBeTruthy();
    });

    it("se ferme avec le bouton Fermer", async () => {
        render(<Harness />);
        await userEvent.click(await screen.findByRole("button", { name: "Fermer" }));
        expect(await screen.findByText("fermée")).toBeTruthy();
    });
});
