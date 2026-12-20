import { expect, test, type Browser, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";
import { chooseOption } from "./helpers/select";

/**
 * Catalogue d'API, contre le vrai backend : publication en 5 étapes, annonce dans le fil,
 * documentation, version, favoris + notification, avis, discussion, collection, projet associé.
 */

const PREFIX = "e2eapi_";
const SHOTS = process.env.E2E_SCREENSHOTS;
const stamp = Date.now().toString(36);
const ADA = `${PREFIX}ada_${stamp}`;
const BOB = `${PREFIX}bob_${stamp}`;
const API = `Kongo Pay ${stamp}`;
const PROJECT = `Marché Gombe ${stamp}`;

test.describe.configure({ mode: "serial" });
test.setTimeout(240_000);
test.afterAll(() => deleteUsers(PREFIX));

let ada: Page;
let bob: Page;
let apiUrl = "";

async function newUser(browser: Browser, username: string) {
    const page = await (await browser.newContext()).newPage();
    await signupAndVerify(page, username);
    return page;
}

const tab = (page: Page, name: RegExp) => page.getByRole("tablist", { name: "Sections de l'API" }).getByRole("tab", { name });

test("publier une API en 5 étapes, annonce dans le fil", async ({ browser }) => {
    ada = await newUser(browser, ADA);
    bob = await newUser(browser, BOB);

    await ada.goto("/explore/publish", { timeout: 60_000 });
    await ada.getByLabel("Nom de l'API").fill(API);
    await ada.getByLabel("Accroche").fill("Paiements Mobile Money unifiés pour la RDC");
    await ada.getByLabel("Description").fill("Une seule API pour Airtel Money, M-Pesa et Orange Money.");
    await chooseOption(ada, ada.getByLabel("Catégorie"), "Paiement & finance");
    await ada.getByRole("button", { name: "Suivant" }).click();
    await ada.getByLabel("URL de base").fill("https://api.kongopay.dev/v1");
    await ada.getByRole("button", { name: "Suivant" }).click();
    await ada.getByLabel("Fonctionnalités (une par ligne)").fill("Paiement en un appel\nWebhooks signés");
    await ada.getByLabel("Démarrage rapide").fill("Créez une clé dans votre espace, puis appelez /payments.");
    await ada.getByRole("button", { name: "Suivant" }).click();
    await chooseOption(ada, ada.getByLabel("Tarification"), "Gratuite");
    await ada.getByRole("button", { name: "Suivant" }).click();
    if (SHOTS) await ada.screenshot({ path: `${SHOTS}/api-publish.png`, fullPage: true });
    await ada.getByRole("button", { name: "Publier l'API" }).click();

    await expect(ada.getByRole("heading", { level: 1, name: API })).toBeVisible({ timeout: 40_000 });
    apiUrl = ada.url();
    await expect(ada.getByText("Paiement en un appel")).toBeVisible();

    // Documenter un endpoint (onglet Documentation).
    await tab(ada, /Documentation/).click();
    await ada.getByRole("button", { name: "Documenter un endpoint" }).click();
    const form = ada.getByRole("form", { name: "Nouvel endpoint" });
    await chooseOption(ada, form.getByLabel("Méthode"), "POST");
    await form.getByLabel("Chemin").fill("/payments");
    await form.getByLabel("Résumé").fill("Initier un paiement");
    await form.getByLabel("Paramètres (un par ligne)").fill("amount:body:number:requis — Montant en CDF");
    await form.getByRole("button", { name: "Ajouter l'endpoint" }).click();
    await expect(ada.getByRole("list", { name: "Endpoints" })).toContainText("/payments");
    await expect(ada.getByRole("cell", { name: "amount *" })).toBeVisible();

    // L'annonce paraît dans le fil de bob, avec la carte de l'API.
    await bob.goto("/home", { timeout: 60_000 });
    const card = bob.getByRole("link", { name: new RegExp(API) }).first();
    await expect(card).toBeVisible({ timeout: 30_000 });
    await expect(card).toContainText("Nouvelle API");
    if (SHOTS) await bob.screenshot({ path: `${SHOTS}/api-feed.png`, fullPage: true });
});

test("favori, nouvelle version notifiée, avis et discussion", async () => {
    // bob trouve l'API dans le catalogue et la met en favori.
    await bob.goto("/explore", { timeout: 60_000 });
    await bob.getByLabel("Rechercher une API").fill(stamp);
    const result = bob.getByRole("article", { name: API });
    await expect(result).toBeVisible({ timeout: 30_000 });
    await result.getByRole("button", { name: `Ajouter ${API} aux favoris` }).click();
    await expect(result.getByRole("button", { name: `Retirer ${API} des favoris` })).toBeVisible();
    if (SHOTS) await bob.screenshot({ path: `${SHOTS}/api-catalog.png`, fullPage: true });

    // ada publie une version : bob est notifié.
    await ada.goto(`${apiUrl}#versions`);
    await ada.getByRole("button", { name: "Publier une version" }).click();
    const vform = ada.getByRole("form", { name: "Nouvelle version" });
    await vform.getByLabel("Version").fill("v2.0.0");
    await vform.getByLabel("Résumé").fill("Support d'Orange Money");
    await vform.getByLabel("Nouveautés (une par ligne)").fill("Orange Money");
    await vform.getByRole("button", { name: "Publier la version" }).click();
    await expect(ada.getByRole("list", { name: "Historique des versions" })).toContainText("v2.0.0");

    await bob.goto("/notifications");
    await expect(bob.getByText(/v2\.0\.0|nouvelle version/i).first()).toBeVisible({ timeout: 30_000 });

    // bob donne son avis et ouvre une discussion ; ada répond en tant qu'équipe.
    await bob.goto(`${apiUrl}#avis`);
    const review = bob.getByRole("form", { name: "Mon avis" });
    await review.getByRole("radio", { name: "4 sur 5" }).click();
    await review.getByLabel("Titre").fill("Intégration rapide");
    await review.getByLabel("Votre expérience").fill("En production en une après-midi.");
    await review.getByRole("button", { name: "Publier mon avis" }).click();
    await expect(bob.getByRole("region", { name: "Avis des membres" })).toContainText("Intégration rapide");
    await expect(tab(bob, /Avis/)).toContainText("1");

    await tab(bob, /Discussions/).click();
    await bob.getByRole("button", { name: /Poser une question/ }).click();
    const disc = bob.getByRole("form", { name: "Nouvelle discussion" });
    await disc.getByLabel("Titre").fill("Jeton expiré trop vite");
    await disc.getByLabel("Message").fill("Le jeton expire au bout de 5 minutes.");
    await disc.getByRole("button", { name: "Publier" }).click();
    await expect(bob.getByRole("list", { name: "Discussions" })).toContainText("Jeton expiré trop vite");

    await ada.goto(`${apiUrl}#discussions`);
    await ada.getByLabel(/Répondre à « Jeton expiré trop vite »/).fill("Corrigé dans la v2.0.0.");
    await ada.getByRole("button", { name: "Répondre", exact: true }).click();
    await expect(ada.getByRole("list", { name: "Réponses" })).toContainText("Équipe");

    // Comment Box : bob réagit à la réponse de l'équipe puis y répond (un seul niveau).
    await bob.reload();
    await tab(bob, /Discussions/).click();
    const replies = bob.getByRole("list", { name: "Réponses" });
    await expect(replies).toContainText("Corrigé dans la v2.0.0.");
    await replies.getByRole("button", { name: "Ajouter une réaction" }).first().click();
    const reacted = bob.waitForResponse((r) => r.url().endsWith("/reactions/"));
    await bob.getByRole("button", { name: "Réagir avec 👍" }).click();
    expect((await reacted).status()).toBe(200);
    await expect(replies.getByRole("button", { name: "👍 1" })).toHaveAttribute("aria-pressed", "true");
    await replies.getByRole("button", { name: "Répondre", exact: true }).first().click();
    await replies.getByLabel(/^Répondre à [^«]/).fill("Confirmé, merci !");
    const replied = bob.waitForResponse((r) => r.url().includes("/replies/") && r.request().method() === "POST");
    await replies.getByRole("button", { name: "Répondre", exact: true }).last().click();
    expect((await replied).status()).toBe(201);
    await expect(replies).toContainText("Confirmé, merci !");
    if (SHOTS) await bob.screenshot({ path: `${SHOTS}/api-discussions.png`, fullPage: true });
});

test("collection et projet associé", async () => {
    // bob range l'API dans une nouvelle collection.
    await bob.goto(apiUrl);
    await bob.getByRole("button", { name: `Ajouter ${API} à une collection` }).click();
    const dialog = bob.getByRole("dialog", { name: "Ajouter à une collection" });
    await dialog.getByLabel("Nouvelle collection").fill("Paiements RDC");
    await dialog.getByRole("button", { name: "Créer" }).click();
    await expect(dialog.getByRole("checkbox", { name: /Paiements RDC/ })).toHaveAttribute("aria-checked", "true");
    await dialog.getByRole("button", { name: /Fermer/ }).click();

    await bob.goto("/explore/collections");
    await bob.getByRole("link", { name: /Paiements RDC/ }).click();
    await expect(bob.getByRole("article", { name: API })).toBeVisible({ timeout: 30_000 });

    // bob associe l'API à son projet ; le projet apparaît sur la fiche de l'API.
    await bob.goto("/projects");
    const dlg = bob.getByRole("dialog", { name: "Présenter une réalisation technique" });
    await expect(async () => {
        await bob.getByRole("button", { name: "Présenter un projet" }).first().click();
        await expect(dlg).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 40_000 });
    await dlg.getByLabel("Nom du projet").fill(PROJECT);
    await dlg.getByLabel("Secteur d'activité").click();
    await bob.getByRole("option", { name: "Commerce & distribution" }).click();
    await dlg.getByLabel("Présentation & objectif").fill("Paiement des étals en ligne.");
    await dlg.getByRole("button", { name: "Publier le projet" }).click();
    await expect(bob.getByRole("heading", { level: 1, name: PROJECT })).toBeVisible({ timeout: 40_000 });

    await bob.getByRole("tab", { name: "API associées" }).click();
    await bob.getByRole("button", { name: "Associer une API" }).click();
    await bob.getByLabel("Rechercher une API à associer").fill(stamp);
    await bob.getByRole("button", { name: `Associer ${API}` }).click();
    await expect(bob.getByRole("region", { name: "API associées" })).toContainText("Utilise");
    if (SHOTS) await bob.screenshot({ path: `${SHOTS}/api-project.png`, fullPage: true });

    await bob.goto(apiUrl);
    await expect(bob.getByRole("region", { name: "Utilisée par" })).toContainText(PROJECT);
    if (SHOTS) await bob.screenshot({ path: `${SHOTS}/api-page.png`, fullPage: true });
});
