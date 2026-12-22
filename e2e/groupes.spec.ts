import { readFileSync } from "node:fs";
import path from "node:path";

import { expect, test, type Browser, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers, makeStaff } from "./helpers/backend";

/** Groupes privés, réactions, messages épinglés et fichiers, contre le vrai backend. */

const PREFIX = "e2egrp_";
const SHOTS = process.env.E2E_SCREENSHOTS;
const stamp = Date.now().toString(36);
const ADA = `${PREFIX}ada_${stamp}`;
const BOB = `${PREFIX}bob_${stamp}`;
const MODO = `${PREFIX}modo_${stamp}`;
const GROUP = "Architecture API";
const PNG = readFileSync(path.resolve(__dirname, "../public/sangisa.png"));

test.describe.configure({ mode: "serial" });
test.setTimeout(240_000);
test.use({ navigationTimeout: 120_000, actionTimeout: 20_000 });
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
const box = (page: Page) => page.getByRole("textbox", { name: `Message à ${GROUP}` });
const row = (page: Page, text: string) => page.locator("article").filter({ hasText: text }).first();
const list = (page: Page) => page.getByRole("complementary", { name: "Conversations privées" });
const pins = (page: Page) => page.getByRole("region", { name: "Messages épinglés" });

async function menu(page: Page, text: string, item: string) {
    await row(page, text).hover();
    await row(page, text).getByRole("button", { name: "Plus d'actions sur ce message" }).click();
    await page.getByRole("menuitem", { name: item, exact: true }).click();
}

test("ada crée un groupe avec bob, qui la suit", async ({ browser }) => {
    ada = await newUser(browser, ADA);
    bob = await newUser(browser, BOB);
    await bob.goto(`/profile/${ADA}`);
    await bob.getByRole("button", { name: `Suivre ${ADA}` }).first().click();
    await expect(bob.getByRole("button", { name: `Ne plus suivre ${ADA}` }).first()).toBeVisible();

    await ada.goto("/echanges");
    await ada.getByRole("button", { name: "Créer un groupe" }).click();
    const dialog = ada.getByRole("dialog");
    await dialog.getByLabel("Nom du groupe").fill(GROUP);
    await dialog.getByTitle("Vert").click();
    await dialog.getByRole("checkbox", { name: new RegExp(BOB) }).click();
    await shot(ada, "grp-1-creation");
    for (const width of [320, 375, 768]) {
        await ada.setViewportSize({ width, height: 720 });
        await expect(dialog.getByRole("button", { name: "Créer le groupe" })).toBeInViewport({ ratio: 1 });
        expect(await ada.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
        if (width === 375) await shot(ada, "grp-1-creation-mobile");
    }
    await ada.setViewportSize({ width: 1280, height: 720 });
    await dialog.getByRole("button", { name: "Créer le groupe" }).click();
    await ada.waitForURL(/\/echanges\?c=/);
    await expect(ada.getByText("a créé le groupe").first()).toBeVisible();

    await bob.goto("/echanges");
    await list(bob).getByRole("button", { name: new RegExp(GROUP) }).first().click();
    await expect(box(bob)).toBeVisible();
});

test("fichiers : image affichée, document téléchargé, type refusé", async () => {
    const input = ada.locator('input[type="file"]');
    await input.setInputFiles([{ name: "virus.exe", mimeType: "application/octet-stream", buffer: Buffer.from("MZ") }]);
    await expect(ada.getByText("ce type de fichier n'est pas accepté")).toBeVisible();
    await input.setInputFiles([
        { name: "schema.png", mimeType: "image/png", buffer: PNG },
        { name: "notes.md", mimeType: "text/markdown", buffer: Buffer.from("# Notes") },
    ]);
    await expect(ada.getByRole("list", { name: "Fichiers à envoyer" }).getByRole("listitem")).toHaveCount(2);
    await box(ada).fill("Voici le schéma");
    await box(ada).press("Enter");
    await expect(ada.getByRole("list", { name: "Fichiers à envoyer" })).toHaveCount(0);

    const received = row(bob, "Voici le schéma");
    await expect(received).toBeVisible({ timeout: 20_000 });
    const image = received.getByRole("img", { name: "schema.webp" });
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeGreaterThan(1);
    const [download] = await Promise.all([bob.waitForEvent("download"), received.getByRole("link", { name: /notes\.md/ }).click()]);
    expect(download.suggestedFilename()).toBe("notes.md");
});

test("réactions et messages épinglés arrivent chez l'autre", async () => {
    await row(bob, "Voici le schéma").hover();
    await row(bob, "Voici le schéma").getByRole("button", { name: "Réagir à ce message" }).click();
    await bob.getByRole("button", { name: "Réagir avec 🎉" }).click();
    await expect(row(bob, "Voici le schéma").getByRole("button", { name: "🎉 : 1 réaction" })).toHaveAttribute("aria-pressed", "true");
    const chip = row(ada, "Voici le schéma").getByRole("button", { name: /^🎉/ });
    await expect(chip).toBeVisible({ timeout: 20_000 });
    await chip.click();
    await expect(chip).toContainText("2");

    await menu(bob, "Voici le schéma", "Épingler");
    await expect(row(ada, "Voici le schéma").getByText("Épinglé")).toBeVisible({ timeout: 20_000 });
    await ada.getByRole("button", { name: "Messages épinglés", exact: true }).click();
    await expect(pins(ada).getByText("Voici le schéma")).toBeVisible();
    await shot(ada, "grp-2-fil");
    await pins(ada).getByRole("button", { name: "Désépingler" }).click();
    await expect(pins(ada).getByText(/Aucun message épinglé/)).toBeVisible();
    await ada.getByRole("button", { name: "Fermer les messages épinglés" }).click();
});

test("un fichier signalé est visible par l'équipe", async ({ browser }) => {
    await menu(bob, "Voici le schéma", "Signaler ce message");
    const dialog = bob.getByRole("dialog");
    await dialog.getByRole("button", { name: /Arnaque/ }).click();
    await dialog.getByRole("button", { name: "Envoyer le signalement" }).click();
    await expect(dialog.getByText("Merci pour votre signalement")).toBeVisible();
    await dialog.getByRole("button", { name: "Terminé" }).click();

    const modo = await newUser(browser, MODO);
    makeStaff(MODO);
    await modo.goto("/moderation");
    await modo.getByLabel("Rechercher un dossier").fill(stamp);
    await modo.getByRole("button", { name: /Examiner.*Voici le schéma/ }).click();
    const image = modo.getByRole("img", { name: "schema.webp" });
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeGreaterThan(1);
    await shot(modo, "grp-6-moderation");
});

test("petits écrans : fil, épingles et gestion du groupe sans débordement", async () => {
    for (const width of [320, 375, 768]) {
        await ada.setViewportSize({ width, height: 720 });
        await ada.reload();
        await expect(box(ada)).toBeInViewport();
        await expect(ada.getByRole("button", { name: "Joindre des fichiers" })).toBeInViewport();
        await expect(row(ada, "Voici le schéma")).toBeVisible();
        const overflow = () => ada.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(await overflow()).toBeLessThanOrEqual(0);
        if (width === 375) await shot(ada, "grp-3-mobile-fil");
        await ada.getByRole("button", { name: "2 personnes" }).click();
        await expect(ada.getByRole("dialog").getByRole("button", { name: "Quitter le groupe" })).toBeInViewport();
        expect(await overflow()).toBeLessThanOrEqual(0);
        if (width === 375) await shot(ada, "grp-4-mobile-groupe");
        await ada.keyboard.press("Escape");
    }
    await ada.setViewportSize({ width: 1366, height: 768 });
});

test("renommer, puis ada quitte : bob devient responsable", async () => {
    await ada.getByRole("button", { name: "2 personnes" }).click();
    const dialog = ada.getByRole("dialog", { name: "Gérer le groupe" });
    await dialog.getByLabel("Nom du groupe").fill("API v2");
    await dialog.getByRole("button", { name: "Enregistrer" }).click();
    await expect(ada.getByText("a renommé le groupe « API v2 »").first()).toBeVisible({ timeout: 20_000 });
    await expect(dialog).toBeVisible();
    await shot(ada, "grp-5-gestion");
    await dialog.getByRole("button", { name: "Quitter le groupe" }).click();
    await ada.getByRole("alertdialog").getByRole("button", { name: "Quitter" }).click();
    await expect(ada.getByText("Vous n'avez pas encore de conversation.")).toBeVisible();

    await expect(bob.getByText("a quitté le groupe").first()).toBeVisible({ timeout: 20_000 });
    await expect(bob.getByRole("button", { name: "1 personne" })).toBeVisible({ timeout: 20_000 });
    await bob.getByRole("button", { name: "Options de la conversation" }).click();
    await expect(bob.getByRole("menuitem", { name: "Gérer le groupe" })).toBeVisible();
    expect(errors).toEqual([]);
});
