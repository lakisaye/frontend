import { expect, test } from "@playwright/test";

import { deleteUsers, pendingCode } from "./helpers/backend";
import { login, PASSWORD, signupAndVerify, formReady } from "./helpers/auth";

/**
 * Parcours complets du module accounts, contre le vrai backend Django (localhost:8000).
 * Les codes envoyés par e-mail sont relus dans la session via backend/scripts/e2e_helper.py.
 */

const PREFIX = "e2eacc_";
const NEW_PASSWORD = "Lakisaye-neuf-77!";

test.describe.configure({ mode: "serial" });
test.afterAll(() => deleteUsers(PREFIX));

function newUsername() {
    return `${PREFIX}${Date.now().toString(36)}`;
}

test("une page privée renvoie vers la connexion puis y revient", async ({ page }) => {
    await page.goto("/settings/account");
    await expect(page).toHaveURL(/\/login\?next=%2Fsettings%2Faccount$/);
});

test("inscription, compte, changement de mot de passe, déconnexion, reconnexion", async ({ page }) => {
    const username = newUsername();
    await signupAndVerify(page, username);

    // Paramètres du compte : données réelles de /api/v1/accounts/me/
    await page.goto("/settings/account");
    await expect(page.getByRole("heading", { name: "Informations personnelles" })).toBeVisible();
    await expect(page.locator("#email")).toHaveValue(`${username}@example.com`);

    await page.locator("#first_name").fill("Ada");
    await page.locator("#last_name").fill("Lovelace");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("Informations enregistrées.")).toBeVisible();
    await expect(page.getByLabel("Menu du profil")).toContainText("AL"); // Navbar à jour

    // Mauvais mot de passe actuel : erreur du backend sur le champ
    await page.goto("/settings/security");
    await page.locator("#current_password").fill("Faux-mot-de-passe-1!");
    await page.locator("#new_password").fill(NEW_PASSWORD);
    await page.locator("#confirm_password").fill(NEW_PASSWORD);
    await page.getByRole("button", { name: "Changer le mot de passe" }).click();
    await expect(page.locator("#current_password-error")).toBeVisible({ timeout: 20_000 });

    await page.locator("#current_password").fill(PASSWORD);
    await page.getByRole("button", { name: "Changer le mot de passe" }).click();
    await expect(page.getByText("Mot de passe modifié. Vous restez connecté.")).toBeVisible({ timeout: 20_000 }); // hachage lent en dev

    // Déconnexion
    await page.goto("/settings/account");
    await page.locator("#session").getByRole("button", { name: "Se déconnecter" }).click();
    await page.waitForURL("**/login");
    await page.goto("/settings/account");
    await expect(page).toHaveURL(/\/login\?next=/);

    // Reconnexion avec le nouveau mot de passe → retour sur la page demandée
    await login(page, username, NEW_PASSWORD);
    await page.waitForURL("**/settings/account");
    await expect(page.locator("#first_name")).toHaveValue("Ada");
});

test("mot de passe oublié : code par e-mail puis nouveau mot de passe", async ({ page, browser }) => {
    const username = newUsername();
    await signupAndVerify(page, username);

    // Nouveau navigateur, non connecté
    const context = await browser.newContext();
    const anon = await context.newPage();
    await anon.goto("/forgot-password");
    await formReady(anon, "#email");
    await anon.locator("#email").fill(`${username}@example.com`);
    await anon.getByRole("button", { name: "Envoyer le code de vérification" }).click();
    await expect(anon.getByText("Vérifiez votre boîte de réception")).toBeVisible();

    // Mauvais code
    await anon.locator("#otp-verification").fill("000000");
    await anon.getByRole("button", { name: "Valider et continuer" }).click();
    await expect(anon.getByText(/Code incorrect|expiré/)).toBeVisible();

    await anon.locator("#otp-verification").fill(await pendingCode(context));
    await anon.getByRole("button", { name: "Valider et continuer" }).click();
    await anon.waitForURL("**/reset-password");

    await anon.locator("#reset-password").fill(NEW_PASSWORD);
    await anon.locator("#reset-confirm").fill(NEW_PASSWORD);
    await anon.getByRole("button", { name: "Mettre à jour le mot de passe" }).click();
    await expect(anon.getByText("Mot de passe mis à jour")).toBeVisible({ timeout: 20_000 });

    await anon.getByRole("link", { name: "Aller à la connexion" }).click();
    await login(anon, username, NEW_PASSWORD);
    await anon.waitForURL("**/home");
    await context.close();
});

test("suppression du compte : confirmation, fermeture, puis retour en se reconnectant", async ({ page }) => {
    const username = newUsername();
    await signupAndVerify(page, username);

    await page.goto("/settings/delete");
    const remove = page.locator("#suppression").getByRole("button", { name: "Supprimer mon compte" });
    await remove.click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Supprimer mon compte" }).click();

    // Identité redemandée : annuler ne ferme rien.
    await expect(page.locator("#reauth-value")).toBeVisible();
    await page.locator("#suppression").getByRole("button", { name: "Annuler" }).click();
    await expect(remove).toBeEnabled();

    await remove.click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Supprimer mon compte" }).click();
    await page.locator("#reauth-value").fill(PASSWORD);
    await page.getByRole("button", { name: "Confirmer" }).click();
    await page.waitForURL("**/login?compte=ferme");
    await formReady(page, "#username");
    await expect(page.getByText("Votre compte est fermé.")).toBeVisible();

    await login(page, username, PASSWORD);
    await page.goto("/settings/account");
    await expect(page.locator("#email")).toHaveValue(`${username}@example.com`);
});
