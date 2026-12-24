import { expect, type Page } from "@playwright/test";

import { pendingCode } from "./backend";

export const PASSWORD = "Lakisaye-e2e-42!";

/**
 * Les pages d'auth arrivent en streaming : React insère d'abord le formulaire dans un bloc caché,
 * puis le met en place (révélation différée de quelques centaines de ms). Pendant ce temps il existe
 * en double : on attend qu'il ne reste qu'une copie avant de remplir.
 */
export async function formReady(page: Page, field: string) {
    // Une seule copie, visible, et qui le reste : le bloc caché peut arriver juste après la première.
    const ready = async () => {
        expect(await page.locator(field).count()).toBe(1);
        expect(await page.locator(`${field}:visible`).count()).toBe(1);
    };
    await expect(async () => {
        await ready();
        await page.waitForTimeout(500);
        await ready();
    }).toPass({ timeout: 10_000 });
}

/**
 * Inscription par l'interface + saisie du code e-mail (lu dans la session Django).
 * Par défaut l'onboarding est passé ; `keepOnboarding` s'arrête sur sa première étape.
 */
export async function signupAndVerify(page: Page, username: string, password = PASSWORD, { keepOnboarding = false } = {}) {
    await page.goto("/register");
    await formReady(page, "#username");
    await page.locator("#username").fill(username);
    await page.locator("#email").fill(`${username}@example.com`);
    await page.locator("#password").fill(password);
    await page.locator("#password2").fill(password);
    await page.getByRole("checkbox", { name: /J.accepte les conditions/ }).click();
    await page.getByRole("button", { name: /S'inscrire/ }).click();

    await page.waitForURL("**/verify-email");
    await formReady(page, "#otp-verification");
    await page.locator("#otp-verification").fill(await pendingCode(page.context()));
    await page.getByRole("button", { name: "Valider et continuer" }).click();
    await page.waitForURL("**/onboarding");
    if (keepOnboarding) return;
    // Compte prêt à l'emploi : on passe l'onboarding (sinon chaque connexion y ramène).
    await page.getByRole("button", { name: /^Passer/ }).click();
    await page.waitForURL("**/home");
}

export async function login(page: Page, username: string, password: string) {
    await page.waitForURL(/\/login/);
    await formReady(page, "#username");
    await page.locator("#username").fill(username);
    await page.getByPlaceholder("Votre mot de passe").fill(password);
    await page.getByRole("button", { name: "Se connecter", exact: true }).click();

    // Après une connexion par mot de passe, « Enregistrer vos informations de connexion ? »
    // peut s'afficher : les tests répondent « Pas maintenant » pour continuer vers la page visée.
    await page.waitForURL((url) => url.pathname !== "/login");
    if (new URL(page.url()).pathname === "/save-login") {
        await page.getByRole("button", { name: "Pas maintenant" }).click();
        await page.waitForURL((url) => url.pathname !== "/save-login");
    }
}
