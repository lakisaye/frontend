// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import { OrganizationLogo } from "@/features/organizations/components/OrganizationLogo";

import { ProfileAvatar } from "./ProfileAvatar";

afterEach(cleanup);

describe("ProfileAvatar (Avatar shadcn)", () => {
    it("affiche les initiales sans photo", () => {
        const { container } = render(<ProfileAvatar name="Ada Lovelace" />);
        expect(container.textContent).toBe("AL");
        expect(container.querySelector("img")).toBeNull();
    });

    it("affiche les initiales quand la photo ne se charge pas", async () => {
        // jsdom ne charge pas les images : la photo reste indisponible, les initiales prennent le relais.
        const { container } = render(<ProfileAvatar name="Ada Lovelace" src="https://media.invalid/ada.png" />);
        expect(container.textContent).toBe(""); // pas de flash d'initiales pendant le chargement
        expect(await screen.findByText("AL", {}, { timeout: 2000 })).toBeTruthy();
    });
});

describe("OrganizationLogo (Avatar shadcn)", () => {
    it("affiche le monogramme sans logo", () => {
        const { container } = render(<OrganizationLogo name="Kongo Pay" />);
        expect(container.textContent?.length).toBeGreaterThan(0);
        expect(container.querySelector("img")).toBeNull();
    });
});
