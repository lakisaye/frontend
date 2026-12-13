import { expect, test, type Browser, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";

/**
 * Module social, contre le vrai backend : annuaire, suivre / ne plus suivre,
 * fil « Abonnements », compteurs et listes d'abonnés sur le profil.
 */

const PREFIX = "e2esoc_";
const SHOTS = process.env.E2E_SCREENSHOTS;
const stamp = Date.now().toString(36);
const ADA = `${PREFIX}ada_${stamp}`;
const BOB = `${PREFIX}bob_${stamp}`;

test.describe.configure({ mode: "serial" });
test.setTimeout(120_000);
test.afterAll(() => deleteUsers(PREFIX));

let ada: Page;
let bob: Page;

async function newUser(browser: Browser, username: string) {
    const page = await (await browser.newContext()).newPage();
    await signupAndVerify(page, username);
    return page;
}

test("ada trouve bob dans l'annuaire, le suit et voit ses publications dans Abonnements", async ({ browser }) => {
    ada = await newUser(browser, ADA);
    bob = await newUser(browser, BOB);

    await bob.goto("/home");
    await bob.locator("#composer-input").fill(`Bonjour de bob ${stamp}`);
    await bob.locator("#composer").getByRole("button", { name: "Publier" }).click();
    await expect(bob.locator("article").filter({ hasText: `Bonjour de bob ${stamp}` })).toBeVisible();

    await ada.goto("/home");
    await ada.getByRole("tab", { name: "Abonnements" }).click();
    await expect(ada.getByText("Aucune publication de vos abonnements")).toBeVisible();
    await expect(ada.getByRole("heading", { name: "Développeurs à suivre" })).toBeVisible();

    await ada.goto("/members");
    await ada.getByPlaceholder("Nom, identifiant ou titre…").fill(BOB);
    const card = ada.locator("article").filter({ hasText: `@${BOB}` });
    await expect(card).toBeVisible();
    await expect(ada.locator("article")).toHaveCount(1);
    const put = ada.waitForResponse((r) => r.url().includes("/follow/") && r.request().method() === "PUT");
    await card.getByRole("button", { name: `Suivre ${BOB}` }).click();
    expect((await put).status()).toBe(200);
    const followed = card.getByRole("button", { name: `Ne plus suivre ${BOB}` });
    await expect(followed).toHaveAttribute("aria-pressed", "true");
    if (SHOTS) await ada.screenshot({ path: `${SHOTS}/members.png`, fullPage: true });

    await ada.goto("/home");
    await ada.getByRole("tab", { name: "Abonnements" }).click();
    await expect(ada.locator("article").filter({ hasText: `Bonjour de bob ${stamp}` })).toBeVisible();
    await expect(ada.locator("article")).toHaveCount(1);
    if (SHOTS) await ada.screenshot({ path: `${SHOTS}/home-following.png`, fullPage: true });
});

test("bob voit « Vous suit » sur le profil d'ada, la suit en retour et consulte ses abonnés", async () => {
    await bob.goto(`/profile/${ADA}`);
    const bar = bob.getByRole("region", { name: "Abonnements" });
    await expect(bar.getByText("Vous suit")).toBeVisible();
    await expect(bar.getByRole("button", { name: /0 abonné$/ })).toBeVisible();
    await bar.getByRole("button", { name: `Suivre ${ADA}` }).click();
    await expect(bar.getByRole("button", { name: /1 abonné$/ })).toBeVisible();
    if (SHOTS) await bob.screenshot({ path: `${SHOTS}/profile-follow.png`, fullPage: true });

    await bob.goto("/profile");
    const mine = bob.getByRole("region", { name: "Abonnements" });
    await expect(mine.getByRole("button", { name: /^1 abonné$/ })).toBeVisible();
    await expect(mine.getByRole("button", { name: /^1 abonnement$/ })).toBeVisible();
    await expect(mine.getByRole("button", { name: /Suivre/ })).toHaveCount(0); // pas de « Suivre » sur soi
    await mine.getByRole("button", { name: /^1 abonné$/ }).click();
    const dialog = bob.getByRole("dialog", { name: "Abonnés" });
    await expect(dialog.getByRole("link", { name: new RegExp(ADA) })).toBeVisible();
    await expect(dialog.getByText("vous suit")).toBeVisible();
});

test("ada ne suit plus bob : son fil Abonnements se vide", async () => {
    await ada.goto(`/profile/${BOB}`);
    const bar = ada.getByRole("region", { name: "Abonnements" });
    await bar.getByRole("button", { name: `Ne plus suivre ${BOB}` }).click();
    await expect(bar.getByRole("button", { name: `Suivre ${BOB}` })).toBeVisible();
    await expect(bar.getByRole("button", { name: /^0 abonné$/ })).toBeVisible();

    await ada.goto("/home");
    await ada.getByRole("tab", { name: "Abonnements" }).click();
    await expect(ada.getByText("Aucune publication de vos abonnements")).toBeVisible();
});

test("un visiteur anonyme parcourt l'annuaire et doit se connecter pour suivre", async ({ page }) => {
    await page.goto(`/members`);
    await page.getByPlaceholder("Nom, identifiant ou titre…").fill(ADA);
    const card = page.locator("article").filter({ hasText: `@${ADA}` });
    await card.getByRole("button", { name: `Suivre ${ADA}` }).click();
    await page.waitForURL(/\/login\?next=%2Fmembers/);
});
