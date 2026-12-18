// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { highlightCode } from "@/lib/highlighter";

import { CodeSnippet, codeLanguage } from "./CodeSnippet";

afterEach(cleanup);

describe("codeLanguage", () => {
    it("préfère le langage saisi par l'auteur", () => {
        expect(codeLanguage(" Python ", "main.ts")).toBe("Python");
    });

    it("devine le langage depuis l'extension du fichier", () => {
        expect(codeLanguage("", "api/views.py")).toBe("py");
        expect(codeLanguage(null, "Dockerfile")).toBe("");
    });
});

describe("highlightCode", () => {
    it("reconnaît les noms tapés par les membres et les extensions", async () => {
        for (const name of ["Python", "C++", "c#", "Node.js", "rs", "kt"]) {
            expect(await highlightCode("x", name), name).not.toBeNull();
        }
    });

    it("ignore un langage inconnu ou un nom piégé", async () => {
        expect(await highlightCode("x", "brainfuck")).toBeNull();
        expect(await highlightCode("x", "toString")).toBeNull();
    });
});

describe("CodeSnippet", () => {
    it("affiche le fichier, le langage, colore le code et numérote les lignes", async () => {
        const code = "def a():\n    return 1\n\nprint(a())";
        const { container } = render(<CodeSnippet code={code} language="Python" filename="main.py" />);

        expect(screen.getByText("main.py")).toBeTruthy();
        expect(screen.getByText("Python")).toBeTruthy();
        expect(container.querySelector("[data-numbered]")).not.toBeNull();
        expect(container.querySelectorAll("[data-slot=code-block-line]")).toHaveLength(4);
        // Coloration Shiki : des jetons avec leurs variables de couleur.
        await waitFor(() => expect(container.querySelector("[data-slot=code-block-line] span[style*='--shiki-dark']")).not.toBeNull());
    });

    it("copie le code et l'annonce", async () => {
        const writeText = vi.fn(() => Promise.resolve());
        Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
        render(<CodeSnippet code="echo ok" title="Requête cURL" language="bash" />);

        await userEvent.click(screen.getByRole("button", { name: /copier/i }));

        expect(writeText).toHaveBeenCalledWith("echo ok");
        expect(await screen.findByText("Code copié")).toBeTruthy();
    });

    it("en aperçu : pas de bouton copier ni de numéros, contenu non focusable", () => {
        const { container } = render(<CodeSnippet code={"a\nb\nc\nd\ne"} preview />);

        expect(screen.getByText("extrait")).toBeTruthy();
        expect(screen.queryByRole("button")).toBeNull();
        expect(container.querySelector("[data-numbered]")).toBeNull();
        expect(container.querySelector("pre")?.getAttribute("tabindex")).toBe("-1");
    });
});
