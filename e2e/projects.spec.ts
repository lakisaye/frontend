import { expect, test, type Browser, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";
import { chooseOption } from "./helpers/select";

/** Projets : présentation, équipe, journal publié dans le fil, projet privé, profil. */

const PREFIX = "e2epj_";
const SHOTS = process.env.E2E_SCREENSHOTS;
const stamp = Date.now().toString(36);
const ADA = `${PREFIX}ada_${stamp}`;
const BOB = `${PREFIX}bob_${stamp}`;
const EVE = `${PREFIX}eve_${stamp}`;
const PUBLIC = `Biloko Pay ${stamp}`;
const PRIVATE = `Outil interne ${stamp}`;
const PROBLEM = `Doublons au retour du réseau ${stamp}`;
const SECRET = `Migration secrète ${stamp}`;

test.describe.configure({ mode: "serial" });
test.setTimeout(180_000);
test.afterAll(() => deleteUsers(PREFIX));

let ada: Page;
let bob: Page;
let eve: Page;
let projectUrl = "";

async function newUser(browser: Browser, username: string) {
    const page = await (await browser.newContext()).newPage();
    await signupAndVerify(page, username);
    return page;
}

async function presentProject(page: Page, name: string, isPrivate = false) {
    const dialog = page.getByRole("dialog", { name: "Présenter une réalisation technique" });
    await expect(async () => {
        if (!/\/projects$/.test(page.url())) await page.goto("/projects");
        await page.getByRole("button", { name: "Présenter un projet" }).first().click();
        await expect(dialog).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 40_000 });
    await dialog.getByLabel("Nom du projet").fill(name);
    await dialog.getByLabel("Secteur d'activité").click();
    await page.getByRole("option", { name: "Finance & assurance" }).click();
    await dialog.getByLabel("Présentation & objectif").fill("Paiement mobile hors ligne pour les marchés de Kinshasa.");
    await dialog.getByLabel("Lien de démonstration").fill("https://demo.biloko.dev");
    if (isPrivate) await dialog.getByRole("switch", { name: "Projet privé" }).click();
    await dialog.getByRole("button", { name: "Publier le projet" }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible({ timeout: 60_000 }); // 1re compilation en dev : ~40 s
    return page.url();
}

test("présenter un projet, inviter un co-équipier, journal dans le fil", async ({ browser }) => {
    ada = await newUser(browser, ADA);
    bob = await newUser(browser, BOB);
    eve = await newUser(browser, EVE);

    projectUrl = await presentProject(ada, PUBLIC);
    await expect(ada.getByRole("region", { name: "Équipe du projet" })).toContainText("Auteur");

    // ada invite bob ; bob accepte depuis le bandeau
    const team = ada.getByRole("form", { name: "Inviter un co-équipier" });
    await team.getByLabel("Nom d'utilisateur à inviter").fill(`@${BOB}`);
    await team.getByRole("button", { name: "Inviter" }).click();
    await expect(ada.getByText(`@${BOB}`)).toBeVisible();

    await bob.goto(projectUrl);
    await bob.getByRole("button", { name: "Rejoindre l'équipe" }).click();
    await expect(bob.getByRole("region", { name: "Équipe du projet" })).toContainText("Co-équipier");

    // bob publie un problème rencontré dans le journal
    const composer = bob.getByRole("form", { name: "Publier une mise à jour du projet" });
    await composer.getByRole("radio", { name: "Problème rencontré" }).click();
    await composer.getByLabel("Titre de l'entrée").fill(PROBLEM);
    await composer.getByLabel("Description de l'entrée").fill("Deux paiements identiques arrivent après la reconnexion.");
    await composer.getByRole("button", { name: "Publier sur le projet" }).click();
    const entry = bob.getByRole("article").filter({ hasText: PROBLEM });
    await expect(entry).toContainText("Ouvert");
    await expect(bob.getByRole("tab", { name: "Journal & Publications (1)" })).toBeVisible();

    // ada (équipe) le marque résolu
    await ada.reload();
    const adaEntry = ada.getByRole("article").filter({ hasText: PROBLEM });
    await adaEntry.getByRole("button", { name: "Marquer résolu" }).click();
    await expect(adaEntry).toContainText("Résolu");

    // eve, hors équipe : étoile, suit, rejoint les testeurs, ne publie pas
    await eve.goto(projectUrl);
    await expect(eve.getByRole("form", { name: "Publier une mise à jour du projet" })).toHaveCount(0);
    await eve.getByRole("button", { name: /Ajouter une étoile/ }).click();
    await expect(eve.getByRole("button", { name: "Retirer l'étoile (1)" })).toBeEnabled();
    await eve.getByRole("button", { name: "Suivre le projet" }).click();
    await expect(eve.getByRole("button", { name: "Projet suivi" })).toBeEnabled();
    await eve.getByRole("tab", { name: /Testeurs & Retours/ }).click();
    const testers = eve.getByRole("form", { name: "Participer aux tests" });
    await testers.getByLabel("Ce que vous testez").fill("Parcours mobile");
    await testers.getByRole("button", { name: "Rejoindre la liste des testeurs" }).click();
    await expect(eve.getByRole("region", { name: "Testeurs et contributeurs" })).toContainText("Parcours mobile");
    if (SHOTS) {
        await eve.getByRole("tab", { name: /Journal & Publications/ }).click();
        await expect(eve.getByRole("article").filter({ hasText: PROBLEM })).toBeVisible();
        await eve.screenshot({ path: `${SHOTS}/project-page.png`, fullPage: true });
    }

    // Le journal apparaît dans le fil de eve (retrouvé par la recherche)
    await eve.goto("/home");
    await eve.getByLabel("Rechercher dans les publications").fill(PROBLEM);
    const feedEntry = eve.getByRole("article").filter({ hasText: PROBLEM });
    await expect(feedEntry).toBeVisible({ timeout: 20_000 });
    await expect(feedEntry.getByRole("link", { name: PUBLIC })).toBeVisible();
    await expect(feedEntry).toContainText("Résolu");
    if (SHOTS) await eve.screenshot({ path: `${SHOTS}/feed-project.png`, fullPage: true });

    // Catalogue : le projet, son étoile et la dernière entrée du journal
    await eve.goto("/projects");
    const card = eve.getByRole("article", { name: PUBLIC });
    await expect(card).toContainText("Journal : Problème rencontré");
    await expect(card).toContainText("1 publication");
    if (SHOTS) await eve.screenshot({ path: `${SHOTS}/projects-catalog.png`, fullPage: true });
});

test("projet privé : journal réservé à l'équipe, publication depuis le fil, profil", async () => {
    await presentProject(ada, PRIVATE, true);
    const privateUrl = ada.url();

    // ada publie depuis le compositeur du fil, type « Projet »
    await ada.goto("/home");
    await ada.getByRole("tab", { name: "Projet", exact: true }).click();
    await chooseOption(ada, ada.getByLabel("Projet concerné"), `${PRIVATE} (privé)`);
    const composer = ada.getByRole("form", { name: "Publier une mise à jour du projet" });
    await composer.getByRole("radio", { name: "Décision technique" }).click();
    await composer.getByLabel("Titre de l'entrée").fill(SECRET);
    await composer.getByLabel("Description de l'entrée").fill("On passe à PostgreSQL 17 avant l'ouverture.");
    await composer.getByRole("button", { name: "Publier sur le projet" }).click();
    await expect(ada.getByRole("article").filter({ hasText: SECRET })).toBeVisible();

    // bob (équipe du projet public seulement) et eve ne voient ni le projet, ni son journal
    for (const page of [bob, eve]) {
        await page.goto("/home");
        await expect(page.getByRole("article").first()).toBeVisible({ timeout: 20_000 });
        await expect(page.getByRole("article").filter({ hasText: SECRET })).toHaveCount(0);
        await page.goto(privateUrl);
        await expect(page.getByRole("heading", { name: "Projet introuvable" })).toBeVisible();
    }

    // Profil d'ada : onglet « Projets » (les deux pour elle, le public seulement pour eve)
    await eve.goto(`/profile/${ADA}`);
    await eve.getByRole("tab", { name: "Projets" }).click();
    await expect(eve.getByRole("article", { name: PUBLIC })).toBeVisible();
    await expect(eve.getByRole("article", { name: PRIVATE })).toHaveCount(0);
    await ada.goto("/profile");
    await ada.getByRole("tab", { name: "Projets" }).click();
    await expect(ada.getByRole("article", { name: PRIVATE })).toBeVisible();
    await expect(ada.getByRole("article", { name: PUBLIC })).toBeVisible();
});
