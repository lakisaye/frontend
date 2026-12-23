import { expect, test, type Browser, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";

/** Échanges reliés au site, contre le vrai backend : discussions liées, mentions et messages transformés en questions. */

const PREFIX = "e2elien_";
const SHOTS = process.env.E2E_SCREENSHOTS;
const API = process.env.E2E_API_URL ?? "http://localhost:8000";
const stamp = Date.now().toString(36);
const ADA = `${PREFIX}ada_${stamp}`;
const BOB = `${PREFIX}bob_${stamp}`;
const CLUB = `Django ${stamp}`;
const PROJECT = `Marché ${stamp}`;
const JOB = `Développeuse Django ${stamp}`;
const MISSION = `API Mobile Money ${stamp}`;

test.describe.configure({ mode: "serial" });
test.setTimeout(240_000);
test.use({ navigationTimeout: 120_000, actionTimeout: 20_000 });
test.afterAll(() => deleteUsers(PREFIX));

let ada: Page;
let bob: Page;
let club: string;
const errors: string[] = [];

async function newUser(browser: Browser, username: string) {
    const page = await (await browser.newContext()).newPage();
    page.on("pageerror", (error) => errors.push(`${username}: ${error.message}`));
    await signupAndVerify(page, username);
    return page;
}

/** Écriture directe dans l'API avec la session de la page (préparation du scénario). */
async function post(page: Page, path: string, data: object, form = false) {
    return page.evaluate(async ([api, path, body, form]) => {
        const token = await (await fetch(`${api}/csrf/`, { credentials: "include" })).json() as Record<string, string>;
        const fields = new FormData();
        if (form) Object.entries(JSON.parse(body)).forEach(([key, value]) => fields.append(key, String(value)));
        const response = await fetch(`${api}/api/v1${path}`, {
            method: "POST", credentials: "include", body: form ? fields : body,
            headers: { "X-CSRFToken": Object.values(token)[0], ...(form ? {} : { "Content-Type": "application/json" }) },
        });
        if (!response.ok) throw new Error(`${path} : ${response.status} ${await response.text()}`);
        return response.status === 204 ? null : response.json();
    }, [API, path, JSON.stringify(data), form] as const);
}

const setMode = (mode: "open" | "approval") => ada.evaluate(async ([api, slug, join_mode]) => {
    const token = await (await fetch(`${api}/csrf/`, { credentials: "include" })).json() as Record<string, string>;
    const response = await fetch(`${api}/api/v1/collectives/${slug}/`, {
        method: "PATCH", credentials: "include", body: JSON.stringify({ join_mode }),
        headers: { "Content-Type": "application/json", "X-CSRFToken": Object.values(token)[0] },
    });
    if (!response.ok) throw new Error(`${response.status} ${await response.text()}`);
}, [API, club, mode] as const);
const shot = async (page: Page, name: string) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` }); };
const box = (page: Page, name: string) => page.getByRole("textbox", { name: `Message à ${name}` });
const row = (page: Page, text: string) => page.locator("article").filter({ hasText: text }).first();
const list = (page: Page) => page.getByRole("complementary", { name: "Conversations privées" });
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const say = async (page: Page, name: string, text: string) => {
    await box(page, name).fill(text);
    await box(page, name).press("Enter");
    await expect(row(page, text)).toBeVisible();
};
const menu = async (page: Page, text: string, item: string) => {
    await row(page, text).hover();
    await row(page, text).getByRole("button", { name: "Plus d'actions sur ce message" }).click();
    await page.getByRole("menuitem", { name: item }).click();
};

test("l'équipe d'un projet ouvre sa discussion", async ({ browser }) => {
    ada = await newUser(browser, ADA);
    bob = await newUser(browser, BOB);
    const { slug } = await post(ada, "/projects/", { name: PROJECT, description: "Paiement mobile pour les marchés.", sector: "commerce" });
    await ada.goto(`/projects/${slug}`);
    const team = (page: Page) => page.getByRole("region", { name: "Équipe du projet" });
    await expect(team(ada)).toBeVisible();
    await expect(team(ada).getByRole("button", { name: "Discussion d'équipe" })).toHaveCount(0); // seule dans l'équipe
    const invited = await post(ada, `/projects/${slug}/team/invite/`, { username: BOB });
    await post(bob, `/projects/team/${invited.id}/accept/`, {});
    await ada.reload();
    await team(ada).getByRole("button", { name: "Discussion d'équipe" }).click();
    await ada.waitForURL(/\/echanges\?c=/);
    await expect(ada.getByRole("heading", { level: 1, name: PROJECT })).toBeVisible();
    await say(ada, PROJECT, "Bonjour l'équipe");
    await shot(ada, "lien-1-projet");
    await ada.getByRole("button", { name: /Équipe du projet · 2 personnes/ }).click();
    const people = ada.getByRole("dialog", { name: PROJECT });
    await expect(people.getByText(`@${BOB}`)).toBeVisible();
    await expect(people.getByRole("button", { name: "Quitter le groupe" })).toHaveCount(0);
    await ada.keyboard.press("Escape");

    await bob.goto("/echanges");
    await list(bob).getByRole("button", { name: new RegExp(PROJECT) }).first().click();
    await expect(row(bob, "Bonjour l'équipe")).toBeVisible();
    await bob.getByRole("button", { name: "Options de la conversation" }).click();
    await bob.getByRole("menuitem", { name: "Voir le projet" }).click();
    await bob.waitForURL(`**/projects/${slug}`);
});

test("mission et candidature : chacun retrouve la bonne discussion", async () => {
    const mission = await post(ada, "/missions/", {
        title: MISSION, summary: "Brancher le paiement mobile sur la boutique.", description: "Intégrer les paiements Mobile Money à notre boutique Django existante.",
        location: "Goma", category: "service", compensation_model: "fixed", amount: 1500, currency: "USD", deliverables: ["Code source"], status: "open",
        proposal_deadline: new Date(Date.now() + 864e6).toISOString().slice(0, 10),
    });
    const proposal = await post(bob, `/missions/${mission.id}/proposals/`, { delay: "3 semaines", message: "J'ai déjà intégré Mobile Money pour deux boutiques." });
    await bob.goto(`/opportunites/missions/${mission.id}`);
    await expect(bob.getByRole("heading", { level: 1, name: MISSION })).toBeVisible({ timeout: 60_000 });
    await expect(bob.getByRole("button", { name: "Discussion", exact: true })).toHaveCount(0);
    await post(ada, `/missions/proposals/${proposal.id}/accept/`, {});
    await bob.reload();
    await bob.getByRole("button", { name: "Discussion", exact: true }).click();
    await bob.waitForURL(/\/echanges\?c=/);
    await say(bob, MISSION, "Je commence lundi");
    await ada.goto(`/opportunites/missions/${mission.id}/gestion`);
    await ada.getByRole("button", { name: "Discussion", exact: true }).click({ timeout: 60_000 });
    await ada.waitForURL(/\/echanges\?c=/);
    await expect(row(ada, "Je commence lundi")).toBeVisible();

    const org = await post(ada, "/organizations/", { name: `Kivu ${stamp}`, slug: `e2elien-${stamp}`, kind: "company" });
    const job = await post(ada, "/opportunities/jobs/", {
        organization: org.slug, title: JOB, location: "Goma", summary: "Rejoindre notre équipe paiement.", description: "Vous concevez et maintenez les API de paiement de nos marchands.",
        contract_type: "cdi", work_mode: "hybrid", domain: "software", status: "published", responsibilities: ["API"], required_skills: ["Python"], require_cv: false,
    });
    await post(bob, `/opportunities/jobs/${job.id}/apply/`, { cover_letter: "Je construis des API Django depuis quatre ans." }, true);
    await ada.goto(`/activites/recrutement?offre=${job.id}`);
    await ada.getByRole("button", { name: "Dossier" }).first().click({ timeout: 60_000 });
    await shot(ada, "lien-2-dossier");
    await ada.getByRole("button", { name: "Écrire au candidat" }).click();
    await ada.waitForURL(/\/echanges\?c=/);
    await ada.getByRole("textbox", { name: /Message à/ }).fill("Êtes-vous disponible jeudi ?");
    await ada.getByRole("textbox", { name: /Message à/ }).press("Enter");
    await expect(row(ada, "Êtes-vous disponible jeudi ?")).toBeVisible();
    await bob.goto("/echanges");
    await list(bob).getByRole("button", { name: new RegExp(JOB) }).first().click();
    await expect(row(bob, "Êtes-vous disponible jeudi ?")).toBeVisible();
    await expect(bob.getByRole("button", { name: /Candidature · 2 personnes/ })).toBeVisible();
    await shot(bob, "lien-3-candidat");
});

test("mentionner un membre dans un salon le prévient", async () => {
    club = (await post(ada, "/collectives/", { name: CLUB })).slug;
    await post(bob, `/collectives/${club}/join/`, {});
    await setMode("approval"); // questions réservées aux membres
    await ada.goto(`/echanges?k=${club}`);
    await ada.getByRole("complementary", { name: `Salons de ${CLUB}` }).getByRole("button", { name: "Général" }).click();
    const field = box(ada, "Général");
    const options = ada.getByRole("listbox", { name: "Membres à mentionner" });
    await field.pressSequentially("Merci @");
    await ada.waitForTimeout(800);
    await expect(options).toHaveCount(0); // rien avant la première lettre
    await field.pressSequentially("e2elien");
    await expect(options.getByRole("option")).toHaveCount(1);
    await shot(ada, "lien-4-mention");
    await field.press("Enter");
    await expect(field).toHaveValue(`Merci @${BOB} `);
    await expect(options).toHaveCount(0);
    await field.pressSequentially("comment paginer une grande liste ?");
    await field.press("Enter");
    await expect(row(ada, "comment paginer").getByRole("link", { name: `@${BOB}` })).toHaveAttribute("href", `/profile/${BOB}`);

    await bob.goto("/notifications");
    await bob.getByRole("link", { name: /vous a mentionné dans un salon/ }).first().click();
    await expect(row(bob, "comment paginer")).toBeVisible();
});

test("un message devient une question", async () => {
    await menu(bob, "comment paginer", "Transformer en question"); // message d'ada : interne au collectif
    const drawer = bob.getByRole("dialog", { name: "Transformer en question" });
    await expect(drawer.getByText("Où publier la question ?")).toHaveCount(0);
    await expect(drawer.getByText(`Seuls les membres de ${CLUB} verront cette question.`)).toBeVisible();
    await expect(drawer.getByLabel("Détails")).toHaveValue(/comment paginer/);
    await drawer.getByLabel("Titre").fill("Comment paginer une grande liste ?");
    await shot(bob, "lien-5-question");
    await drawer.getByRole("button", { name: "Publier la question" }).click();
    await expect(drawer).toHaveCount(0);
    const link = row(bob, "comment paginer").getByRole("link", { name: /Question : Comment paginer/ });
    await expect(link).toBeVisible();
    await expect(row(ada, "comment paginer").getByRole("link", { name: /Question :/ })).toBeVisible({ timeout: 20_000 });
    await shot(bob, "lien-6-lien");
    await link.click();
    await expect(bob.getByRole("heading", { level: 1, name: "Comment paginer une grande liste ?" })).toBeVisible({ timeout: 60_000 });

    await say(ada, "Général", "Quel outil pour tester une API ?");
    await menu(ada, "Quel outil", "Transformer en question");
    const mine = ada.getByRole("dialog", { name: "Transformer en question" });
    await expect(mine.getByRole("button", { name: new RegExp(CLUB) })).toHaveAttribute("aria-pressed", "true");
    await mine.getByRole("button", { name: /Espace public/ }).click();
    await expect(mine.getByText("Cette question sera visible de tous")).toBeVisible();
    await ada.keyboard.press("Escape");

    // Collectif ouvert : ses questions sont publiques, on n'y reprend pas le message d'un autre.
    await setMode("open");
    await bob.goto(`/echanges?k=${club}`);
    await bob.getByRole("complementary", { name: `Salons de ${CLUB}` }).getByRole("button", { name: "Général" }).click();
    await row(bob, "Quel outil").hover();
    await row(bob, "Quel outil").getByRole("button", { name: "Plus d'actions sur ce message" }).click();
    await expect(bob.getByRole("menuitem", { name: "Copier le texte" })).toBeVisible();
    await expect(bob.getByRole("menuitem", { name: "Transformer en question" })).toHaveCount(0);
});

test("petits écrans : rien ne dépasse", async () => {
    for (const width of [320, 375, 768]) {
        await ada.setViewportSize({ width, height: 720 });
        await ada.goto(`/echanges?k=${club}`);
        // Sans salon choisi, le tiroir est déjà ouvert.
        await ada.getByRole("complementary", { name: `Salons de ${CLUB}` }).locator("visible=true").getByRole("button", { name: "Général" }).click();
        await box(ada, "Général").pressSequentially("@e2e");
        await expect(ada.getByRole("option").first()).toBeInViewport();
        expect(await overflow(ada)).toBeLessThanOrEqual(0);
        await expect(row(ada, "comment paginer").getByRole("link", { name: /Question :/ })).toBeVisible();
        if (width === 375) await shot(ada, "lien-7-mobile-mention");
        await box(ada, "Général").press("Escape");
        await box(ada, "Général").fill("");
        await menu(ada, "Quel outil", "Transformer en question");
        await expect(ada.getByRole("dialog", { name: "Transformer en question" }).getByLabel("Titre")).toBeInViewport();
        expect(await overflow(ada)).toBeLessThanOrEqual(0);
        if (width === 375) await shot(ada, "lien-8-mobile-question");
    }
    expect(errors).toEqual([]);
});
