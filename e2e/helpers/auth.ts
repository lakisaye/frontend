import type { Page } from "@playwright/test";

import { pendingCode } from "./backend";

export const PASSWORD = "Lakisaye-e2e-42!";

/** Inscription par l'interface + saisie du code e-mail (lu dans la session Django). */
export async function signupAndVerify(page: Page, username: string, password = PASSWORD) {
    await page.goto("/register");
    await page.locator("#username").fill(username);
    await page.locator("#email").fill(`${username}@example.com`);
    await page.locator("#password").fill(password);
    await page.locator("#password2").fill(password);
    await page.getByRole("button", { name: /S'inscrire/ }).click();

    await page.waitForURL("**/verify-email");
    await page.locator("#otp-verification").fill(await pendingCode(page.context()));
    await page.getByRole("button", { name: "Valider et continuer" }).click();
    await page.waitForURL("**/onboarding");
}

export async function login(page: Page, username: string, password: string) {
    await page.waitForURL(/\/login/);
    await page.locator("#username").fill(username);
    await page.getByPlaceholder("Votre mot de passe").fill(password);
    await page.getByRole("button", { name: "Se connecter", exact: true }).click();
}
