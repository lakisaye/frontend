import { expect, test } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";

/** Onboarding, contre le vrai backend : parcours « informaticien » de bout en bout. */

const PREFIX = "e2eonb_";
test.afterAll(() => deleteUsers(PREFIX));

test("parcours informaticien : domaines, situation, puis profil", async ({ page }) => {
    test.setTimeout(120_000);
    const username = `${PREFIX}${Date.now().toString(36)}`;
    await signupAndVerify(page, username, undefined, { keepOnboarding: true });

    const next = page.getByRole("button", { name: /^Continuer/ });
    await expect(page.getByRole("radio", { name: /Je suis recruteur·se/ })).toBeVisible();
    await expect(page.getByRole("radio", { name: /Je fais tout/ })).toBeVisible();
    await page.getByRole("radio", { name: /Je suis informaticien/ }).click();
    await next.click();

    await page.getByLabel("Prénom").fill("Patrice");
    await page.getByLabel("Nom", { exact: true }).fill("Ilunga");
    await page.getByLabel("Titre professionnel").fill("Administrateur systèmes & réseaux");
    await next.click();

    // Domaines : au moins un choix pour continuer
    await expect(page.getByRole("heading", { name: "Vos domaines en informatique" })).toBeVisible();
    await expect(next).toBeDisabled();
    await page.getByRole("checkbox", { name: /Informatique générale/ }).click();
    await page.getByRole("checkbox", { name: /Réseaux & télécoms/ }).click();
    await page.getByRole("checkbox", { name: /Cybersécurité/ }).click();
    await expect(page.getByLabel("Aperçu de votre profil").getByText("Cybersécurité")).toBeVisible();
    await next.click();

    await expect(page.getByRole("heading", { name: "Vos compétences techniques" })).toBeVisible();
    await next.click();
    await page.getByRole("radio", { name: /Confirmé/ }).click();
    await next.click();

    await expect(page.getByText("Informatique générale, Réseaux & télécoms, Cybersécurité")).toBeVisible();
    await expect(page.getByText("Entreprise", { exact: true })).toHaveCount(0);
    await page.getByRole("button", { name: /Terminer et ouvrir Sangisa/ }).click();
    await page.waitForURL("**/home");

    await page.goto("/profile");
    await expect(page.locator("#about").getByText("Cybersécurité · Informatique générale · Réseaux & télécoms")).toBeVisible();
});
