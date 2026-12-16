import { expect, type Page } from "@playwright/test";

import { pendingCode } from "./backend";

export const PASSWORD = "Lakisaye-e2e-42!";

/**
 * Les pages d'auth arrivent en streaming : React insère d'abord le formulaire dans un bloc caché,
 * puis le met en place (révélation différée de quelques centaines de ms). Pendant ce temps il existe
 * en double : on attend qu'il ne reste qu'une copie avant de remplir.
 */
export async function formReady(page: Page, field: string) {
    await expect(page.locator(field)).toHaveCount(1);
}

/** Inscription par l'interface + saisie du code e-mail (lu dans la session Django). */
export async function signupAndVerify(page: Page, username: string, password = PASSWORD) {
    await page.goto("/register");
    await formReady(page, "#username");
    await page.locator("#username").fill(username);
    await page.locator("#email").fill(`${username}@example.com`);
    await page.locator("#password").fill(password);
    await page.locator("#password2").fill(password);
    await page.locator("#terms").click();
    await page.getByRole("button", { name: /S'inscrire/ }).click();

    await page.waitForURL("**/verify-email");
    await formReady(page, "#otp-verification");
    await page.locator("#otp-verification").fill(await pendingCode(page.context()));
    await page.getByRole("button", { name: "Valider et continuer" }).click();
    await page.waitForURL("**/onboarding");
}

export async function login(page: Page, username: string, password: string) {
    await page.waitForURL(/\/login/);
    await formReady(page, "#username");
    await page.locator("#username").fill(username);
    await page.getByPlaceholder("Votre mot de passe").fill(password);
    await page.getByRole("button", { name: "Se connecter", exact: true }).click();
}
