import { expect, test, type Browser, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";

/** Salons des collectifs, contre le vrai backend : accès, non-lus, annonces, rôles et réglages. */

const PREFIX = "e2esal_";
const SHOTS = process.env.E2E_SCREENSHOTS;
const API = process.env.E2E_API_URL ?? "http://localhost:8000";
const stamp = Date.now().toString(36);
const ADA = `${PREFIX}ada_${stamp}`;
const BOB = `${PREFIX}bob_${stamp}`;
const CLUB = `Django ${stamp}`;

test.describe.configure({ mode: "serial" });
test.setTimeout(240_000);
test.use({ navigationTimeout: 120_000, actionTimeout: 20_000 });
test.afterAll(() => deleteUsers(PREFIX));

let ada: Page;
let bob: Page;
let slug: string;
const errors: string[] = [];

async function newUser(browser: Browser, username: string) {
    const page = await (await browser.newContext()).newPage();
    page.on("pageerror", (error) => errors.push(`${username}: ${error.message}`));
    await signupAndVerify(page, username);
    return page;
}

/** Écriture directe dans l'API avec la session de la page (préparation du scénario). */
async function post(page: Page, path: string, data: object) {
    return page.evaluate(async ([api, path, body]) => {
        const token = await (await fetch(`${api}/csrf/`, { credentials: "include" })).json() as Record<string, string>;
        const response = await fetch(`${api}/api/v1${path}`, {
            method: "POST", credentials: "include", body,
            headers: { "Content-Type": "application/json", "X-CSRFToken": Object.values(token)[0] },
        });
        if (!response.ok) throw new Error(`${path} : ${response.status} ${await response.text()}`);
        return response.json();
    }, [API, path, JSON.stringify(data)] as const);
}

const shot = async (page: Page, name: string) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` }); };
const rail = (page: Page) => page.getByRole("navigation", { name: "Navigation des échanges" }).locator("visible=true");
/** Largeur en trop dans la barre et la liste des salons : aucune barre de défilement horizontale. */
const excess = async (page: Page) => Math.max(await rail(page).evaluate((nav) => nav.scrollWidth - nav.clientWidth),
    ...await channels(page).locator("div").evaluateAll((all) => all.map((box) => box.scrollWidth - box.clientWidth)));
const channels = (page: Page) => page.getByRole("complementary", { name: `Salons de ${CLUB}` });
const box = (page: Page, name: string) => page.getByRole("textbox", { name: `Message à ${name}` });
const row = (page: Page, text: string) => page.locator("article").filter({ hasText: text }).first();
const options = async (page: Page, item: string) => {
    await page.getByRole("button", { name: "Options de la conversation" }).click();
    await page.getByRole("menuitem", { name: item }).click();
};

test("le collectif apparaît avec ses salons, ouverts à ses membres", async ({ browser }) => {
    ada = await newUser(browser, ADA);
    bob = await newUser(browser, BOB);
    slug = (await post(ada, "/collectives/", { name: CLUB })).slug;
    await post(bob, `/collectives/${slug}/join/`, {});

    await ada.goto(`/community/${slug}`);
    await ada.getByRole("link", { name: "Salons" }).click();
    await ada.waitForURL(/\/echanges\?k=/); // première compilation de la page en développement
    await expect(channels(ada).getByRole("button", { name: "Général" })).toBeVisible();
    await rail(ada).getByRole("button", { name: CLUB }).click();
    await expect(box(ada, "Général")).toBeVisible();
    for (const height of [720, 240]) { // 240 : la barre défile verticalement
        await ada.setViewportSize({ width: 1280, height });
        expect(await excess(ada)).toBeLessThanOrEqual(0);
    }
    await ada.setViewportSize({ width: 1280, height: 720 });
    await box(ada, "Général").fill("Bienvenue à tous");
    await box(ada, "Général").press("Enter");
    await expect(row(ada, "Bienvenue à tous")).toBeVisible();

    await bob.goto("/home");
    await expect(bob.getByTestId("unread-channels").locator("visible=true")).toBeVisible();
    await bob.goto("/echanges");
    await expect(rail(bob).getByRole("button", { name: CLUB })).toContainText("1");
    await rail(bob).getByRole("button", { name: CLUB }).click();
    await expect(row(bob, "Bienvenue à tous")).toBeVisible();
    await expect(channels(bob).getByText("non lu")).toHaveCount(0, { timeout: 20_000 });
    await expect(channels(bob).getByRole("button", { name: "Créer un salon" })).toHaveCount(0);
});

test("ada publie une annonce : bob est prévenu mais n'y écrit pas", async () => {
    await channels(ada).getByRole("button", { name: "Annonces" }).click();
    await box(ada, "Annonces").fill("Réunion jeudi");
    await box(ada, "Annonces").press("Enter");
    await expect(row(ada, "Réunion jeudi")).toBeVisible();
    await bob.goto("/notifications");
    await expect(bob.getByText("a publié une annonce dans").first()).toBeVisible();
    await bob.getByRole("link", { name: /a publié une annonce dans/ }).first().click();
    await expect(row(bob, "Réunion jeudi")).toBeVisible();
    await expect(bob.getByText("Seule l'équipe du collectif publie dans ce salon.")).toBeVisible();
    await expect(box(bob, "Annonces")).toHaveCount(0);
});

test("ada crée, modifie, modère et supprime un salon", async () => {
    await channels(ada).getByRole("button", { name: "Créer un salon" }).click();
    const drawer = ada.getByRole("dialog", { name: "Créer un salon" });
    await drawer.getByLabel("Nom du salon").fill("général");
    await drawer.getByRole("button", { name: "Créer le salon" }).click();
    await expect(drawer.getByText("Un salon du collectif porte déjà ce nom.")).toBeVisible();
    await drawer.getByLabel("Nom du salon").fill("Entraide");
    await drawer.getByLabel("Sujet (facultatif)").fill("Posez vos questions");
    await shot(ada, "sal-1-creation");
    await drawer.getByRole("button", { name: "Créer le salon" }).click();
    await expect(ada.getByRole("heading", { name: "Bienvenue dans « Entraide »" })).toBeVisible();

    await channels(bob).getByRole("button", { name: "Entraide" }).click({ timeout: 30_000 });
    await box(bob, "Entraide").fill("Achetez mes cours");
    await box(bob, "Entraide").press("Enter");
    await expect(row(ada, "Achetez mes cours")).toBeVisible({ timeout: 20_000 });
    await ada.getByRole("button", { name: /Membres du collectif/ }).click();
    await expect(ada.getByRole("complementary", { name: "Membres du collectif" }).getByText("Créateur")).toBeVisible();
    await shot(ada, "sal-2-fil");
    await ada.getByRole("button", { name: "Fermer la liste des membres" }).click();
    await row(ada, "Achetez mes cours").hover();
    await row(ada, "Achetez mes cours").getByRole("button", { name: "Plus d'actions sur ce message" }).click();
    await ada.getByRole("menuitem", { name: "Retirer ce message" }).click();
    await ada.getByRole("alertdialog").getByRole("button", { name: "Retirer" }).click();
    await expect(bob.getByText("Message retiré par l'équipe du collectif")).toBeVisible({ timeout: 20_000 });

    await options(ada, "Modifier le salon");
    const edit = ada.getByRole("dialog", { name: "Modifier le salon" });
    await edit.getByLabel("Nom du salon").fill("Aide");
    await edit.getByRole("button", { name: "Enregistrer" }).click();
    await expect(ada.getByRole("heading", { level: 1, name: "Aide" })).toBeVisible();
});

test("petits écrans : collectifs, salons et membres sans débordement", async () => {
    const overflow = () => ada.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    for (const width of [320, 375, 768]) {
        await ada.setViewportSize({ width, height: 720 });
        await ada.goto("/echanges");
        await rail(ada).getByRole("button", { name: CLUB }).click();
        await expect(channels(ada).getByRole("button", { name: "Général" })).toBeInViewport();
        if (width === 375) await shot(ada, "sal-3-mobile-salons");
        expect(await excess(ada)).toBeLessThanOrEqual(0);
        expect(await overflow()).toBeLessThanOrEqual(0);
        await channels(ada).getByRole("button", { name: "Général" }).click();
        await expect(box(ada, "Général")).toBeInViewport();
        await ada.getByRole("button", { name: /Membres du collectif/ }).click();
        await expect(ada.getByRole("complementary", { name: "Membres du collectif" }).getByText("Créateur")).toBeInViewport();
        expect(await overflow()).toBeLessThanOrEqual(0);
        if (width === 375) await shot(ada, "sal-4-mobile-membres");
        await ada.getByRole("button", { name: "Fermer la liste des membres" }).click();
        if (width === 768) await shot(ada, "sal-5-tablette");
        if (width === 375) await shot(ada, "sal-6-mobile-fil");
        await ada.getByRole("button", { name: "Ouvrir les conversations et les salons" }).click();
        await expect(channels(ada)).toBeVisible();
        await rail(ada).getByRole("button", { name: "Messages privés" }).click();
        await expect(ada.getByRole("complementary", { name: "Conversations privées" }).getByText("Vous n'avez pas encore de conversation.")).toBeInViewport();
    }
    await ada.setViewportSize({ width: 1366, height: 768 });
    await expect(ada.getByRole("dialog", { name: "Conversations et salons" })).toHaveCount(0);
    await rail(ada).getByRole("button", { name: CLUB }).click();
});

test("supprimer un salon, puis quitter le collectif", async () => {
    await channels(ada).getByRole("button", { name: "Aide" }).click();
    await expect(ada.getByRole("heading", { level: 1, name: "Aide" })).toBeVisible();
    await options(ada, "Supprimer le salon");
    await ada.getByRole("alertdialog").getByRole("button", { name: "Supprimer" }).click();
    await expect(channels(ada).getByRole("button", { name: "Aide" })).toHaveCount(0);
    await expect(bob.getByText("Conversation indisponible")).toBeVisible({ timeout: 20_000 });

    await post(bob, `/collectives/${slug}/leave/`, {});
    await bob.goto("/echanges");
    await expect(bob.getByText("Vous n'avez pas encore de conversation.")).toBeVisible();
    await expect(rail(bob).getByRole("button", { name: CLUB })).toHaveCount(0);
    expect(errors).toEqual([]);
});
