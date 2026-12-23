import { expect, test, type Browser, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";

/** Ordre et catégories des salons d'un collectif, contre le vrai backend. */

const PREFIX = "e2eorg4_";
const SHOTS = process.env.E2E_SCREENSHOTS;
const API = process.env.E2E_API_URL ?? "http://localhost:8000";
const stamp = Date.now().toString(36);
const CLUB = `Kivu ${stamp}`;

test.describe.configure({ mode: "serial" });
test.setTimeout(240_000);
test.use({ navigationTimeout: 120_000, actionTimeout: 20_000 });
test.afterAll(() => deleteUsers(PREFIX));

let ada: Page;
let bob: Page;
let slug: string;
const errors: string[] = [];

async function newUser(browser: Browser, name: string) {
    const page = await (await browser.newContext()).newPage();
    page.on("pageerror", (error) => errors.push(`${name}: ${error.message}`));
    await signupAndVerify(page, `${PREFIX}${name}_${stamp}`);
    return page;
}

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

const shot = async (page: Page, name: string) => {
    if (!SHOTS) return;
    await page.waitForTimeout(400); // fin de l'animation du tiroir
    await page.screenshot({ path: `${SHOTS}/${name}.png` });
};
const list = (page: Page) => page.getByRole("complementary", { name: `Salons de ${CLUB}` });
const drawer = (page: Page) => page.getByRole("dialog", { name: "Organiser les salons" });
const section = (page: Page, name: string) => list(page).getByRole("region", { name, exact: true });
const salons = (page: Page, name: string) => section(page, name).getByRole("listitem");
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test("ada range les salons, bob voit le résultat", async ({ browser }) => {
    ada = await newUser(browser, "ada");
    bob = await newUser(browser, "bob");
    slug = (await post(ada, "/collectives/", { name: CLUB })).slug;
    await post(bob, `/collectives/${slug}/join/`, {});
    for (const name of ["Python", "Aide"]) await post(ada, `/messaging/collectives/${slug}/channels/`, { name });
    await ada.goto(`/echanges?k=${slug}`);
    await expect(salons(ada, "Salons")).toHaveText(["Général", "Annonces", "Python", "Aide"]);

    await list(ada).getByRole("button", { name: "Organiser les salons" }).click();
    await drawer(ada).getByRole("button", { name: "Ajouter une catégorie" }).click();
    await drawer(ada).getByRole("button", { name: "Enregistrer" }).click();
    await expect(drawer(ada).getByText("Donnez un nom à chaque catégorie.")).toBeVisible();
    await drawer(ada).getByLabel("Nom de la catégorie").fill("Entraide");
    await drawer(ada).getByLabel("Nom de la catégorie").press("Enter");
    await expect(drawer(ada)).toBeVisible(); // Entrée n'enregistre pas
    await drawer(ada).getByRole("button", { name: "Descendre Aide" }).click(); // passe sous le titre
    await drawer(ada).getByRole("button", { name: "Monter Annonces" }).click();
    // À la souris : Python lâché sur Aide.
    const from = await drawer(ada).getByRole("listitem").filter({ hasText: "Python" }).getByRole("button", { name: "Déplacer" }).boundingBox();
    const to = await drawer(ada).getByRole("listitem").filter({ hasText: "Aide" }).boundingBox();
    await ada.mouse.move(from!.x + 8, from!.y + 8);
    await ada.mouse.down();
    await ada.mouse.move(from!.x + 8, from!.y + 30, { steps: 5 });
    await ada.mouse.move(from!.x + 8, to!.y + to!.height / 2 + 4, { steps: 10 });
    await ada.mouse.up();
    await shot(ada, "org-1-tiroir");
    await drawer(ada).getByRole("button", { name: "Enregistrer" }).click();
    await expect(drawer(ada)).toHaveCount(0);
    await expect(salons(ada, "Salons")).toHaveText(["Annonces", "Général"]);
    await expect(salons(ada, "Entraide")).toHaveText(["Aide", "Python"]);
    await shot(ada, "org-2-liste");

    await bob.goto(`/echanges?k=${slug}`);
    await expect(salons(bob, "Entraide")).toHaveText(["Aide", "Python"]);
    await expect(list(bob).getByRole("button", { name: "Organiser les salons" })).toHaveCount(0);
});

test("bob replie une catégorie : le nouveau reste visible", async () => {
    const fold = section(bob, "Entraide").getByRole("button", { name: "Entraide", exact: true });
    await fold.click();
    await expect(salons(bob, "Entraide")).toHaveCount(0);
    await bob.reload();
    await expect(fold).toHaveAttribute("aria-expanded", "false"); // retenu sur l'appareil
    await salons(ada, "Entraide").getByRole("button", { name: "Aide" }).click();
    await ada.getByRole("textbox", { name: "Message à Aide" }).fill("Une question");
    await ada.getByRole("textbox", { name: "Message à Aide" }).press("Enter");
    await expect(salons(bob, "Entraide")).toHaveText([/^Aide1 non lu$/], { timeout: 25_000 });
    await fold.click();
    await expect(salons(bob, "Entraide")).toHaveCount(2);
});

test("créer un salon dans une catégorie, puis supprimer la catégorie", async () => {
    await section(ada, "Entraide").getByRole("button", { name: "Créer un salon dans Entraide" }).click();
    const form = ada.getByRole("dialog", { name: "Créer un salon" });
    await expect(form.getByLabel("Catégorie")).toContainText("Entraide");
    await form.getByLabel("Nom du salon").fill("Django");
    await form.getByRole("button", { name: "Créer le salon" }).click();
    await expect(salons(ada, "Entraide")).toHaveText(["Aide", "Python", "Django"]);

    await list(ada).getByRole("button", { name: "Organiser les salons" }).click();
    await drawer(ada).getByRole("button", { name: "Supprimer la catégorie Entraide" }).click();
    await drawer(ada).getByRole("button", { name: "Enregistrer" }).click();
    await expect(salons(ada, "Salons")).toHaveText(["Annonces", "Général", "Aide", "Python", "Django"]);
    await expect(section(ada, "Entraide")).toHaveCount(0);
});

test("petits écrans : le tiroir tient dans la page", async () => {
    for (const width of [320, 375, 768]) {
        await ada.setViewportSize({ width, height: 720 });
        await ada.goto(`/echanges?k=${slug}`);
        await list(ada).getByRole("button", { name: "Organiser les salons" }).click();
        await drawer(ada).getByRole("button", { name: "Ajouter une catégorie" }).click();
        await drawer(ada).getByLabel("Nom de la catégorie").fill("Une catégorie au nom plutôt long, voilà !");
        await expect(drawer(ada).getByRole("button", { name: /Supprimer la catégorie/ })).toBeInViewport({ ratio: 1 });
        await expect(drawer(ada).getByRole("button", { name: "Descendre Général" })).toBeInViewport({ ratio: 1 });
        await expect(drawer(ada).getByRole("button", { name: "Enregistrer" })).toBeInViewport({ ratio: 1 });
        expect(await overflow(ada)).toBeLessThanOrEqual(0);
        const inner = await drawer(ada).locator("form").evaluate((form) => form.parentElement!.scrollWidth - form.parentElement!.clientWidth);
        expect(inner).toBeLessThanOrEqual(0);
        if (width === 375) await shot(ada, "org-3-mobile");
    }
    expect(errors).toEqual([]);
});
