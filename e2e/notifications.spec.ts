import { expect, test, type Browser, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";

/**
 * Notifications, contre le vrai backend : j'aime regroupés, commentaire, mention,
 * badge de la barre de navigation, filtres et lecture.
 */

const PREFIX = "e2ent_";
const SHOTS = process.env.E2E_SCREENSHOTS;
const stamp = Date.now().toString(36);
const ADA = `${PREFIX}ada_${stamp}`;
const BOB = `${PREFIX}bob_${stamp}`;
const EVE = `${PREFIX}eve_${stamp}`;
const POST = `Mise en production ${stamp}`;

test.describe.configure({ mode: "serial" });
test.setTimeout(180_000);
test.afterAll(() => deleteUsers(PREFIX));

async function newUser(browser: Browser, username: string) {
    const page = await (await browser.newContext()).newPage();
    await signupAndVerify(page, username);
    return page;
}

const card = (page: Page, text: string) => page.locator("article").filter({ hasText: text }).first();
const badge = (page: Page) =>
    page.getByRole("navigation", { name: "Navigation principale" }).getByRole("link", { name: /Notifications$/ });

async function findPost(page: Page) {
    await page.goto("/home");
    await page.getByLabel("Rechercher dans les publications").fill(POST);
    const post = card(page, POST);
    await expect(post).toBeVisible();
    return post;
}

test("j'aime regroupés, commentaire, mention et badge", async ({ browser }) => {
    const ada = await newUser(browser, ADA);
    const bob = await newUser(browser, BOB);
    const eve = await newUser(browser, EVE);

    await ada.goto("/home");
    await ada.locator("#composer-input").fill(`${POST} : la v2 est en ligne.`);
    await ada.locator("#composer").getByRole("button", { name: "Publier" }).click();
    await expect(card(ada, POST)).toBeVisible();

    const bobPost = await findPost(bob);
    await bobPost.getByRole("button", { name: /J'aime/ }).click();
    await expect(bobPost.getByRole("button", { name: "1 J'aime" })).toHaveAttribute("aria-pressed", "true");
    await bobPost.getByRole("button", { name: /Commentaire/ }).click();
    await bobPost.getByLabel("Ajouter un commentaire").fill(`Bravo ! @${EVE} tu peux tester ?`);
    await bobPost.getByRole("button", { name: "Commenter", exact: true }).click();
    await expect(bobPost.getByRole("list", { name: "Commentaires" }).getByText("tu peux tester ?")).toBeVisible();

    const evePost = await findPost(eve);
    await evePost.getByRole("button", { name: /J'aime/ }).click();
    await expect(evePost.getByRole("button", { name: "2 J'aime" })).toHaveAttribute("aria-pressed", "true");

    // Ada : badge (2 = j'aime regroupés + commentaire), puis la page.
    await ada.goto("/home");
    await expect(badge(ada)).toContainText("2");
    await ada.goto("/notifications");
    const likes = ada.getByRole("link", { name: new RegExp(`${EVE} et ${BOB} ont aimé votre publication`) });
    await expect(likes).toBeVisible();
    const comment = ada.getByRole("link", { name: new RegExp(`${BOB} a commenté votre publication.*non lue`) });
    await expect(comment).toBeVisible();
    if (SHOTS) await ada.screenshot({ path: `${SHOTS}/notifications.png`, fullPage: true });

    await comment.click();
    await expect(ada).toHaveURL(/\/posts\//, { timeout: 30_000 });
    await expect(ada.getByRole("list", { name: "Commentaires" }).getByText("tu peux tester ?")).toBeVisible({ timeout: 30_000 });
    await ada.goto("/notifications");
    await expect(ada.getByRole("link", { name: new RegExp(`${BOB} a commenté votre publication`) })).not.toContainText("non lue");
    await expect(badge(ada)).toContainText("1");
    await ada.getByRole("button", { name: "Tout marquer comme lu" }).click();
    await expect(badge(ada).getByText(/non lue/)).toHaveCount(0);
    await ada.getByRole("tab", { name: "Non lues" }).click();
    await expect(ada.getByText("Vous êtes à jour")).toBeVisible();

    // Eve : mentionnée dans le commentaire, visible dans la catégorie « Mentions » (colonne latérale).
    await eve.goto("/notifications");
    await eve.getByRole("button", { name: /^Mentions/ }).click();
    await expect(eve.getByRole("link", { name: new RegExp(`${BOB} vous a mentionné dans un commentaire`) })).toBeVisible();
    await eve.getByRole("button", { name: "Supprimer la notification" }).first().click();
    await expect(eve.getByText("Personne ne vous a encore mentionné")).toBeVisible();
    if (SHOTS) await eve.screenshot({ path: `${SHOTS}/notifications-empty.png`, fullPage: true });
});
