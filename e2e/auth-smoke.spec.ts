import { expect, test } from "@playwright/test";

import { formReady } from "./helpers/auth";

/**
 * Test de fumée de la Phase 0 : le front s'affiche et parle bien au backend.
 * Les parcours complets (inscription, connexion, déconnexion) viendront en Phase 1.
 */

test("la page de connexion s'affiche", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator("#username")).toBeVisible();
    await expect(page.getByPlaceholder("Votre mot de passe")).toBeVisible();
});

test("une mauvaise connexion renvoie l'erreur du backend", async ({ page }) => {
    await page.goto("/login");
    await formReady(page, "#username");
    // Format accepté par la validation du formulaire : 3-20 caractères, minuscules, chiffres, . et _
    await page.locator("#username").fill("inconnu_e2e");
    await page.getByPlaceholder("Votre mot de passe").fill("MauvaisMotDePasse-42!");

    const loginResponse = page.waitForResponse((response) =>
        response.url().includes("/_allauth/browser/v1/auth/login"),
    );
    await page.locator('button[type="submit"]').click();

    // La requête atteint bien Django (CORS + CSRF OK) et est refusée proprement.
    expect((await loginResponse).status()).toBe(400);
});
