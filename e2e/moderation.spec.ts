import { expect, test, type Browser, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers, makeStaff } from "./helpers/backend";

/**
 * Modération, contre le vrai backend : signaler, décider, contester, rétablir, puis
 * bloquer et débloquer un membre.
 */

const PREFIX = "e2emod_";
const SHOTS = process.env.E2E_SCREENSHOTS;
const stamp = Date.now().toString(36);
const ADA = `${PREFIX}ada_${stamp}`;
const BOB = `${PREFIX}bob_${stamp}`;
const MODO = `${PREFIX}modo_${stamp}`;
const TEXT = `Gagnez de l'argent facile ${stamp}`;

test.describe.configure({ mode: "serial" });
test.setTimeout(240_000);
test.use({ navigationTimeout: 120_000 });
test.afterAll(() => deleteUsers(PREFIX));

let ada: Page;
let bob: Page;
let modo: Page;
let permalink: string;

async function newUser(browser: Browser, username: string) {
    const page = await (await browser.newContext()).newPage();
    await signupAndVerify(page, username);
    return page;
}

const shot = async (page: Page, name: string) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` }); };
const article = (page: Page) => page.locator("article").filter({ hasText: TEXT });

test("bob signale la publication d'ada", async ({ browser }) => {
    ada = await newUser(browser, ADA);
    bob = await newUser(browser, BOB);
    modo = await newUser(browser, MODO);
    makeStaff(MODO);

    await ada.locator("#composer-input").fill(TEXT);
    await ada.locator("#composer").getByRole("button", { name: "Publier" }).click();
    await expect(article(ada)).toBeVisible();
    permalink = (await article(ada).locator("a:has(time)").getAttribute("href"))!;
    // Sur sa propre publication : modifier et supprimer, mais pas signaler.
    await article(ada).getByRole("button", { name: "Options de la publication" }).click();
    await expect(ada.getByRole("menuitem", { name: "Modifier" })).toBeVisible();
    await expect(ada.getByRole("menuitem", { name: /Signaler/ })).toHaveCount(0);
    await ada.keyboard.press("Escape");

    await bob.goto(permalink);
    await article(bob).getByRole("button", { name: "Options de la publication" }).click();
    await shot(bob, "1-menu");
    await bob.getByRole("menuitem", { name: "Signaler cette publication" }).click();
    const dialog = bob.getByRole("dialog");
    await expect(dialog.getByText("Pourquoi signalez-vous cette publication ?")).toBeVisible();
    await shot(bob, "2-motifs");
    await dialog.getByRole("button", { name: "Arnaque ou offre trompeuse" }).click();
    await dialog.getByLabel(/Précisions/).fill("Demande d'argent");
    await shot(bob, "3-precisions");
    await dialog.getByRole("button", { name: "Envoyer le signalement" }).click();
    await expect(dialog.getByText("Merci pour votre signalement")).toBeVisible();
    await expect(dialog.getByRole("button", { name: new RegExp(`Bloquer ${ADA}`) })).toBeVisible();
    await shot(bob, "4-merci");
    await dialog.getByRole("button", { name: "Terminé" }).click();
});

test("la page de modération est réservée à l'équipe, qui masque la publication", async () => {
    await bob.goto("/moderation");
    await expect(bob.getByRole("heading", { name: "Page réservée à l'équipe" })).toBeVisible();

    await modo.goto("/home");
    await modo.getByRole("button", { name: "Menu du profil" }).click();
    await modo.getByRole("menuitem", { name: /Modération/ }).click();
    await modo.waitForURL("**/moderation");
    await modo.getByLabel("Rechercher un dossier").fill(stamp);
    await modo.getByRole("button", { name: new RegExp(`Examiner cette publication.*${stamp}`) }).click();
    const panel = modo.getByRole("region", { name: "Dossier", exact: true });
    await expect(panel.getByText("Demande d'argent")).toBeVisible();
    await panel.getByText("Masquer le contenu").click();
    await panel.getByLabel(/Message à l'auteur/).fill("Les offres trompeuses sont interdites.");
    await shot(modo, "5-dossier");
    await panel.getByRole("button", { name: "Valider la décision" }).click();
    await expect(panel.getByRole("heading", { name: "Décision : Contenu masqué" })).toBeVisible();

    await bob.goto(permalink);
    await expect(article(bob)).toHaveCount(0);
    await bob.goto("/settings/moderation");
    await expect(bob.getByText("Mesure prise")).toBeVisible();
});

test("ada conteste, l'équipe annule sa décision", async () => {
    await ada.goto("/notifications");
    await ada.getByRole("link", { name: /Votre contenu a été masqué/ }).click();
    await ada.waitForURL("**/settings/moderation");
    await expect(ada.getByText("Les offres trompeuses sont interdites.")).toBeVisible();
    await expect(ada.getByText(BOB)).toHaveCount(0); // le signaleur reste anonyme
    await ada.getByRole("button", { name: "Contester cette décision" }).click();
    await ada.getByLabel(/Pourquoi cette décision/).fill("C'était une blague.");
    await ada.getByRole("button", { name: "Envoyer" }).click();
    await expect(ada.getByText("Contestation en cours d'examen.")).toBeVisible();
    await shot(ada, "6-contestation");

    await modo.goto("/moderation");
    await modo.getByRole("button", { name: /^Contestations/ }).click();
    await modo.getByRole("button", { name: new RegExp(`Examiner cette publication.*${stamp}`) }).click();
    await modo.getByRole("button", { name: "Accepter et annuler la décision" }).click();
    await expect(modo.getByRole("heading", { name: /annulée/ })).toBeVisible();
    await bob.goto(permalink);
    await expect(article(bob)).toBeVisible();
});

test("bob bloque ada depuis son profil puis la débloque", async () => {
    await bob.goto(`/profile/${ADA}`);
    await bob.getByRole("button", { name: "Options pour ce profil" }).click();
    await bob.getByRole("menuitem", { name: `Bloquer ${ADA}` }).click();
    await bob.getByRole("alertdialog").getByRole("button", { name: "Bloquer" }).click();
    await bob.waitForURL("**/home");
    await expect(article(bob)).toHaveCount(0);
    await ada.goto(`/profile/${BOB}`);
    await expect(ada.getByRole("button", { name: `Suivre ${BOB}` })).toHaveCount(0);

    await bob.goto("/settings/blocking");
    await shot(bob, "7-blocages");
    await bob.getByRole("button", { name: `Débloquer ${ADA}` }).click();
    await expect(bob.getByText("Vous n'avez bloqué personne.")).toBeVisible();
    await bob.goto(permalink);
    await expect(article(bob)).toBeVisible();
});

test("aucun débordement sur petit écran", async () => {
    for (const width of [320, 375, 768]) {
        for (const [page, path] of [[bob, "/settings/blocking"], [ada, "/settings/moderation"], [modo, "/moderation"], [bob, permalink]] as const) {
            await page.setViewportSize({ width, height: 800 });
            await page.goto(path);
            await expect(page.locator("h1, article").first()).toBeVisible();
            expect(await page.evaluate(() => document.documentElement.scrollWidth), `${path} à ${width}px`).toBeLessThanOrEqual(width);
        }
    }
    await modo.setViewportSize({ width: 375, height: 800 });
    await modo.goto("/moderation");
    await modo.getByRole("button", { name: "Traités" }).click();
    await modo.getByRole("button", { name: new RegExp(`Examiner cette publication.*${stamp}`) }).click();
    await expect(modo.getByRole("button", { name: "Dossiers" })).toBeVisible();
    await shot(modo, "8-mobile");
});
