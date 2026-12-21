import { expect, test, type Browser, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";

/** Publication riche (éditeur editorcn) : mise en forme, @mention de l'annuaire, rendu et modification. */

const PREFIX = "e2erich_";
const stamp = Date.now().toString(36);
const AUTHOR = `${PREFIX}aut_${stamp}`;
const FRIEND = `${PREFIX}ami_${stamp}`;
const SHOTS = process.env.E2E_SCREENSHOTS;

test.describe.configure({ mode: "serial" });
test.setTimeout(180_000);
test.afterAll(() => deleteUsers(PREFIX));

async function newUser(browser: Browser, username: string): Promise<Page> {
    const page = await (await browser.newContext()).newPage();
    await signupAndVerify(page, username);
    return page;
}

test("publier en gras avec une mention, puis modifier", async ({ browser }) => {
    const friend = await newUser(browser, FRIEND);
    const author = await newUser(browser, AUTHOR);
    await author.goto("/home", { timeout: 60_000 });

    const composer = author.locator("#composer");
    const editor = author.locator("#composer-input");
    await expect(composer.getByRole("button", { name: "Publier" })).toBeDisabled();
    await editor.click();
    await author.keyboard.type(`Lancement ${stamp} `);
    await author.keyboard.press("Control+b");
    await author.keyboard.type("en bêta");
    await author.keyboard.press("Control+b");
    await author.keyboard.type(" merci ");
    await author.keyboard.type(`@${FRIEND.slice(0, 12)}`);
    await author.getByRole("option", { name: new RegExp(FRIEND) }).first().click();
    await composer.getByRole("button", { name: "Publier" }).click();
    await expect(composer.getByRole("status")).toHaveText(/Publié/, { timeout: 20_000 });
    await expect(editor).toHaveText("");

    const card = author.locator("article").filter({ hasText: `Lancement ${stamp}` });
    await expect(card.locator("strong")).toHaveText("en bêta");
    await expect(card.getByRole("link", { name: new RegExp(`^@`) }).last()).toHaveAttribute("href", `/profile/${FRIEND}`);
    if (SHOTS) await card.screenshot({ path: `${SHOTS}/rich-post.png` });

    // La personne mentionnée est notifiée.
    await friend.goto("/notifications");
    await expect(friend.getByText(/vous a mentionné/).first()).toBeVisible({ timeout: 20_000 });

    // Modification : le document est repris dans l'éditeur.
    await card.getByRole("button", { name: "Options de la publication" }).click();
    await author.getByRole("menuitem", { name: "Modifier" }).click();
    const dialog = author.getByRole("dialog", { name: "Modifier la publication" });
    const field = dialog.locator("#edit-content");
    await expect(field.locator("strong")).toHaveText("en bêta");
    await field.click();
    await author.keyboard.press("Control+End");
    await author.keyboard.type(" (corrigé)");
    await dialog.getByRole("button", { name: /Enregistrer/ }).click();
    await expect(dialog).toBeHidden({ timeout: 20_000 });
    await expect(card).toContainText("(corrigé)");
    await expect(card.locator("strong")).toHaveText("en bêta");
});

test("joindre un lien externe : aperçu lu par le serveur, carte sous la publication", async ({ browser }) => {
    const author = await newUser(browser, `${PREFIX}lnk_${stamp}`);
    await author.goto("/home", { timeout: 60_000 });
    const composer = author.locator("#composer");
    await author.locator("#composer-input").fill(`Lien ${stamp} : une page de référence`);
    await composer.getByRole("button", { name: "Lien" }).click();
    await composer.getByLabel("Lien externe").fill("example.com");
    // L'aperçu se charge seul pendant la saisie (sans clic ni Entrée).
    await expect(composer.getByLabel("Aperçu du lien example.com")).toContainText("Example Domain", { timeout: 20_000 });
    await composer.getByRole("button", { name: "Publier" }).click();
    await expect(composer.getByRole("status")).toHaveText(/Publié/, { timeout: 20_000 });
    await expect(composer.getByLabel("Lien externe")).toHaveCount(0);

    const card = author.locator("article").filter({ hasText: `Lien ${stamp}` });
    const link = card.getByRole("link", { name: /Example Domain/ });
    await expect(link).toHaveAttribute("href", "https://example.com");
    await expect(link).toHaveAttribute("target", "_blank");
    if (SHOTS) await card.screenshot({ path: `${SHOTS}/link-post.png` });
});

test("lien sans aperçu : l'adresse reste visible et cliquable dans la publication", async ({ browser }) => {
    const author = await newUser(browser, `${PREFIX}lk2_${stamp}`);
    await author.goto("/home", { timeout: 60_000 });
    const composer = author.locator("#composer");
    await author.locator("#composer-input").fill(`Lien brut ${stamp}`);
    await composer.getByRole("button", { name: "Lien" }).click();
    await composer.getByLabel("Lien externe").fill(`introuvable-${stamp}.example/docs`);
    await expect(composer.getByText("Aperçu indisponible")).toBeVisible({ timeout: 20_000 });
    await composer.getByRole("button", { name: "Publier" }).click();
    await expect(composer.getByRole("status")).toHaveText(/Publié/, { timeout: 20_000 });

    const card = author.locator("article").filter({ hasText: `Lien brut ${stamp}` });
    const link = card.getByRole("link", { name: /nouvel onglet/ });
    await expect(link).toHaveAttribute("href", `https://introuvable-${stamp}.example/docs`);
    await expect(link).toContainText(`introuvable-${stamp}.example/docs`);
    await expect(link).toContainText("Ouvrir");
    if (SHOTS) await card.screenshot({ path: `${SHOTS}/link-post-minimal.png` });
});
