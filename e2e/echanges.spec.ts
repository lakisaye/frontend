import { expect, test, type Browser, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";

/**
 * Messages privés, contre le vrai backend : écrire depuis un profil, recevoir sans recharger,
 * répondre, modifier, supprimer, non-lus, signaler puis bloquer.
 */

const PREFIX = "e2emsg_";
const SHOTS = process.env.E2E_SCREENSHOTS;
const stamp = Date.now().toString(36);
const ADA = `${PREFIX}ada_${stamp}`;
const BOB = `${PREFIX}bob_${stamp}`;

test.describe.configure({ mode: "serial" });
test.setTimeout(240_000);
test.use({ navigationTimeout: 120_000 });
test.afterAll(() => deleteUsers(PREFIX));

let ada: Page;
let bob: Page;
const errors: string[] = [];

async function newUser(browser: Browser, username: string) {
    const page = await (await browser.newContext()).newPage();
    page.on("pageerror", (error) => errors.push(`${username}: ${error.message}`));
    await signupAndVerify(page, username);
    return page;
}

const shot = async (page: Page, name: string) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` }); };
const box = (page: Page, name: string) => page.getByRole("textbox", { name: `Message à ${name}` });
const row = (page: Page, text: string) => page.locator("article").filter({ hasText: text });
const list = (page: Page) => page.getByRole("complementary", { name: "Conversations privées" });
const badge = (page: Page) => page.getByRole("link", { name: /^Échanges/ }).getByTestId("unread-messages");

async function write(page: Page, to: string, text: string) {
    await box(page, to).fill(text);
    await box(page, to).press("Enter");
    await expect(row(page, text)).toBeVisible();
    await expect(box(page, to)).toHaveValue("");
}

async function menu(page: Page, text: string, item: string) {
    const target = row(page, text).first(); // la première : le message, pas une réponse qui le cite
    await target.hover();
    await target.getByRole("button", { name: "Plus d'actions sur ce message" }).click();
    await page.getByRole("menuitem", { name: item }).click();
}

test("ada écrit à bob depuis son profil", async ({ browser }) => {
    ada = await newUser(browser, ADA);
    bob = await newUser(browser, BOB);
    await ada.goto("/echanges");
    await expect(ada.getByText("Vous n'avez pas encore de conversation.")).toBeVisible();
    await shot(ada, "msg-1-vide");
    await ada.goto(`/profile/${BOB}`);
    await ada.getByRole("button", { name: "Message", exact: true }).click();
    await ada.waitForURL(/\/echanges\?c=/);
    await expect(ada.getByText(`Votre échange avec ${BOB}`)).toBeVisible();
    await write(ada, BOB, "Bonjour Bob");
    await write(ada, BOB, "Voici le lien : https://exemple.dev/doc.");
    await expect(row(ada, "Voici le lien").getByRole("link", { name: "https://exemple.dev/doc", exact: true })).toHaveAttribute("rel", /noopener/);
});

test("bob voit les non-lus, lit et répond ; ada reçoit sans recharger", async () => {
    await bob.goto("/home");
    await expect(badge(bob)).toContainText("2");
    await bob.goto("/echanges");
    await expect(list(bob).getByRole("button", { name: new RegExp(`${ADA}.*2 non lus`) })).toBeVisible();
    await shot(bob, "msg-2-non-lus");
    await list(bob).getByRole("button", { name: new RegExp(`^.*${ADA}.*non lus`) }).click();
    await expect(row(bob, "Bonjour Bob")).toBeVisible();
    await expect(badge(bob)).toHaveCount(0);

    await menu(bob, "Bonjour Bob", "Répondre");
    await expect(bob.getByText("Réponse à")).toBeVisible();
    await write(bob, ADA, "Salut Ada !");
    await expect(row(ada, "Salut Ada !")).toBeVisible({ timeout: 15_000 });
    await expect(row(ada, "Salut Ada !").getByText("Bonjour Bob")).toBeVisible();
});

test("modifier et supprimer se répercutent chez l'autre", async () => {
    await menu(ada, "Bonjour Bob", "Modifier");
    await ada.getByRole("textbox", { name: "Modifier le message" }).fill("Bonjour cher Bob");
    await ada.getByRole("button", { name: "Enregistrer" }).click();
    await expect(row(ada, "Bonjour cher Bob").first().getByText("(modifié)")).toBeVisible();
    await expect(row(bob, "Bonjour cher Bob").first()).toBeVisible({ timeout: 15_000 });
    await expect(row(bob, "Salut Ada !").getByText("Bonjour cher Bob")).toBeVisible(); // la citation suit
    await row(bob, "Bonjour cher Bob").first().hover();
    await expect(row(bob, "Bonjour cher Bob").first().getByRole("button", { name: "Modifier ce message" })).toHaveCount(0);
    await shot(ada, "msg-3-fil");

    await menu(ada, "Voici le lien", "Supprimer");
    await ada.getByRole("alertdialog").getByRole("button", { name: "Supprimer" }).click();
    await expect(ada.getByText("Vous avez supprimé ce message")).toBeVisible();
    await expect(bob.getByText("Message supprimé", { exact: true }).first()).toBeVisible({ timeout: 15_000 });
    await expect(bob.getByText("exemple.dev")).toHaveCount(0);
});

test("un message non envoyé est gardé et peut être renvoyé", async () => {
    await ada.route("**/messages/", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
    await box(ada, BOB).fill("Message fragile");
    await box(ada, BOB).press("Enter");
    await expect(ada.getByText(/Non envoyé/)).toBeVisible();
    await ada.unroute("**/messages/");
    await ada.getByRole("button", { name: "Réessayer" }).click();
    await expect(row(ada, "Message fragile")).toBeVisible();
    await expect(ada.getByText(/Non envoyé/)).toHaveCount(0);
});

test("nouveau message, épingler, retirer de la liste", async () => {
    await ada.goto("/echanges");
    await ada.getByRole("button", { name: "Nouveau message" }).first().click();
    const field = ada.getByRole("combobox", { name: "Rechercher un membre" });
    await field.click();
    await expect(ada.getByRole("option")).toHaveCount(0); // rien avant la saisie
    await shot(ada, "msg-6-nouveau");
    await field.pressSequentially("introuvable-zzz");
    await expect(ada.getByText("Aucun membre trouvé.")).toBeVisible();
    await field.fill(BOB);
    await expect(ada.getByRole("option", { name: new RegExp(BOB) })).toBeVisible();
    await shot(ada, "msg-7-suggestions");
    await ada.setViewportSize({ width: 320, height: 720 });
    await expect(ada.getByRole("option", { name: new RegExp(BOB) })).toBeInViewport({ ratio: 1 });
    await shot(ada, "msg-8-suggestions-mobile");
    await ada.setViewportSize({ width: 1280, height: 720 });
    await ada.getByRole("option", { name: new RegExp(BOB) }).click();
    await expect(row(ada, "Message fragile")).toBeVisible(); // la même conversation
    await ada.getByRole("button", { name: "Options de la conversation" }).click();
    await ada.getByRole("menuitem", { name: "Épingler" }).click();
    await expect(list(ada).getByText("Épinglées")).toBeVisible();
    await ada.getByRole("button", { name: "Options de la conversation" }).click();
    await ada.getByRole("menuitem", { name: "Retirer de la liste" }).click();
    await expect(ada).toHaveURL(/\/echanges$/);
    await expect(ada.getByText("Vous n'avez pas encore de conversation.")).toBeVisible();
    await write(bob, ADA, "Toujours là ?");
    await expect(list(ada).getByText("Toujours là ?")).toBeVisible({ timeout: 20_000 });
});

test("petits écrans : la conversation, et la liste dans le tiroir, sans débordement", async () => {
    for (const width of [320, 375, 768]) {
        await ada.setViewportSize({ width, height: 720 });
        await ada.goto("/echanges");
        const item = list(ada).getByRole("button", { name: new RegExp(`${BOB}.*Toujours`) });
        await expect(item).toBeVisible();
        if (width === 375) await shot(ada, "msg-4-mobile-liste");
        await item.click();
        await expect(box(ada, BOB)).toBeInViewport();
        await expect(row(ada, "Toujours là ?")).toBeInViewport();
        expect(await ada.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
        if (width === 375) await shot(ada, "msg-5-mobile-fil");
        await expect(item).toHaveCount(0); // le tiroir s'est refermé
        await ada.getByRole("button", { name: "Ouvrir les conversations et les salons" }).click();
        await expect(item).toBeInViewport();
        await ada.keyboard.press("Escape");
        await expect(item).toHaveCount(0);
        await expect(box(ada, BOB)).toBeVisible();
        // Écrire à quelqu'un depuis le tiroir
        await ada.getByRole("button", { name: "Ouvrir les conversations et les salons" }).click();
        await list(ada).getByRole("button", { name: "Nouveau message" }).first().click();
        await ada.getByRole("combobox", { name: "Rechercher un membre" }).fill(BOB);
        await ada.getByRole("option", { name: new RegExp(BOB) }).click();
        await expect(box(ada, BOB)).toBeInViewport();
    }
    await ada.setViewportSize({ width: 1366, height: 768 });
});

test("bob signale un message puis bloque ada", async () => {
    await menu(bob, "Message fragile", "Signaler ce message");
    const dialog = bob.getByRole("dialog");
    await expect(dialog.getByText("Pourquoi signalez-vous ce message ?")).toBeVisible();
    await bob.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);

    await bob.getByRole("button", { name: "Options de la conversation" }).click();
    await bob.getByRole("menuitem", { name: /Bloquer/ }).click();
    await bob.getByRole("alertdialog").getByRole("button", { name: "Bloquer" }).click();
    await expect(bob.getByText("Vous n'avez pas encore de conversation.")).toBeVisible();
    await expect(ada.getByText("Conversation indisponible")).toBeVisible({ timeout: 20_000 });
    await expect(box(ada, BOB)).toHaveCount(0);
    expect(errors).toEqual([]);
});
