import { expect, test, type Browser, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";

/**
 * Questions & Réponses, contre le vrai backend : question publique, votes pour / contre,
 * réponse acceptée, collaborateurs, Q&R interne d'un collectif, lecture anonyme.
 */

const PREFIX = "e2eqa_";
const SHOTS = process.env.E2E_SCREENSHOTS;
const stamp = Date.now().toString(36);
const ADA = `${PREFIX}ada_${stamp}`;
const BOB = `${PREFIX}bob_${stamp}`;
const EVE = `${PREFIX}eve_${stamp}`;
const TITLE = `Comment éviter les requêtes N+1 sur DRF ? ${stamp}`;
const COLLECTIVE = `Flutter Lubumbashi ${stamp}`;

test.describe.configure({ mode: "serial" });
test.setTimeout(150_000);
test.afterAll(() => deleteUsers(PREFIX));

let ada: Page;
let bob: Page;
let eve: Page;
let questionUrl = "";

async function newUser(browser: Browser, username: string) {
    const page = await (await browser.newContext()).newPage();
    await signupAndVerify(page, username);
    return page;
}

/** Ouvre une fenêtre modale par son bouton (réessaie si la page n'est pas encore hydratée). */
async function openDialog(page: Page, url: RegExp, goto: string, button: string, dialogName: string) {
    const dialog = page.getByRole("dialog", { name: dialogName });
    await expect(async () => {
        if (!url.test(page.url())) await page.goto(goto);
        await page.getByRole("button", { name: button }).first().click();
        await expect(dialog).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 30_000 });
    return dialog;
}

test("ada pose une question publique avec du code", async ({ browser }) => {
    ada = await newUser(browser, ADA);
    bob = await newUser(browser, BOB);
    eve = await newUser(browser, EVE);

    const dialog = await openDialog(ada, /space=questions/, "/community?space=questions", "Poser une question", "Poser une question publique");
    await dialog.getByRole("button", { name: "Question technique" }).click();
    await dialog.getByLabel("Titre").fill(TITLE);
    await dialog.getByLabel("Détails").fill("Ma vue liste 200 articles et déclenche autant de requêtes SQL vers l'auteur.");
    await dialog.getByRole("button", { name: "Ajouter un extrait de code" }).click();
    await dialog.getByLabel("Nom du fichier").fill("views.py");
    await dialog.getByLabel("Code").fill("Article.objects.all()");
    await dialog.getByRole("button", { name: "Publier la question" }).click();

    await expect(ada.getByRole("heading", { level: 1, name: TITLE })).toBeVisible({ timeout: 20_000 });
    questionUrl = ada.url();
    await expect(ada.getByText("views.py")).toBeVisible();
    await expect(ada.getByRole("button", { name: "Question suivie" })).toBeVisible(); // l'auteur suit sa question
    await expect(ada.getByRole("button", { name: "Voter pour la question" })).toBeDisabled();
});

test("votes pour / contre depuis le fil et réponse acceptée", async () => {
    await bob.goto("/community?space=questions");
    await bob.getByLabel("Rechercher dans les Questions & Réponses").fill(stamp);
    const card = bob.getByRole("article", { name: TITLE });
    await expect(card).toBeVisible();
    await card.getByRole("button", { name: /Voter pour/ }).click();
    await expect(card.getByLabel("Score : 1")).toBeVisible();

    await eve.goto(questionUrl);
    await eve.getByRole("button", { name: "Voter contre la question" }).click();
    await expect(eve.getByLabel("Score : 0").first()).toBeVisible();
    await eve.getByRole("button", { name: "Voter contre la question" }).click(); // recliquer annule
    await expect(eve.getByLabel("Score : 1").first()).toBeVisible();

    await bob.goto(questionUrl);
    await bob.getByRole("textbox", { name: "Votre réponse" }).fill("Ajoutez select_related('author') au queryset de la vue.");
    await bob.getByRole("button", { name: "Publier ma réponse" }).click();
    const answer = bob.getByRole("article", { name: `Réponse de ${BOB}` });
    await expect(answer).toBeVisible();
    await expect(bob.getByRole("tab", { name: "Réponses & solutions (1)" })).toBeVisible();

    await ada.reload();
    const adaAnswer = ada.getByRole("article", { name: `Réponse de ${BOB}` });
    await adaAnswer.getByRole("button", { name: /Voter pour/ }).click();
    await expect(adaAnswer.getByLabel("Score : 1")).toBeVisible();
    await adaAnswer.getByRole("button", { name: "Accepter cette réponse" }).click();
    await expect(adaAnswer.getByText("Solution acceptée").first()).toBeVisible();
    await expect(ada.getByText("Résolue").first()).toBeVisible();

    await bob.goto("/community?space=questions");
    await bob.getByRole("tab", { name: "Résolues" }).click();
    await expect(bob.getByRole("article", { name: TITLE })).toBeVisible();
    if (SHOTS) await bob.screenshot({ path: `${SHOTS}/qa-list.png`, fullPage: true });
});

test("collaborateurs : bob se propose, ada identifie eve qui confirme", async () => {
    await bob.goto(questionUrl);
    await bob.getByRole("tab", { name: /Collaborateurs/ }).click();
    await bob.getByLabel("Votre rôle proposé").fill("Tests de performance");
    await bob.getByRole("button", { name: "Rejoindre comme collaborateur" }).click();
    await expect(bob.getByText("Tests de performance")).toBeVisible();
    await expect(bob.getByRole("tab", { name: "Collaborateurs (1)" })).toBeVisible();

    await ada.goto(questionUrl);
    await ada.getByRole("tab", { name: /Collaborateurs/ }).click();
    await ada.getByLabel("Nom d'utilisateur à identifier").fill(EVE);
    await ada.getByRole("button", { name: "Identifier", exact: true }).click();
    await expect(ada.getByText("Invitation envoyée")).toBeVisible();

    await eve.goto(`${questionUrl}#collaborateurs`);
    await eve.reload(); // même page, seule l'ancre change : on recharge pour voir l'invitation
    await eve.getByRole("button", { name: "Confirmer" }).click();
    await expect(eve.getByRole("tab", { name: "Collaborateurs (2)" })).toBeVisible();
    if (SHOTS) await eve.screenshot({ path: `${SHOTS}/qa-question.png`, fullPage: true });
});

test("Q&R interne d'un collectif, séparée des Q&R publiques", async ({ page }) => {
    const dialog = await openDialog(ada, /\/community$/, "/community", "Créer un collectif", "Créer un collectif");
    await dialog.getByLabel("Nom du collectif").fill(COLLECTIVE);
    await dialog.getByRole("button", { name: "Créer le collectif" }).click();
    await expect(ada.getByRole("heading", { level: 1, name: COLLECTIVE })).toBeVisible({ timeout: 40_000 });
    const collectiveUrl = ada.url();

    await ada.getByRole("tab", { name: "Questions & Réponses" }).click();
    const ask = await openDialog(ada, /community\//, collectiveUrl, "Poser une question", `Poser une question · ${COLLECTIVE}`);
    await ask.getByLabel("Titre").fill(`Riverpod ou Bloc pour une app hors-ligne ? ${stamp}`);
    await ask.getByLabel("Détails").fill("Notre app doit fonctionner sans réseau plusieurs jours, quel gestionnaire d'état ?");
    await ask.getByRole("button", { name: "Publier la question" }).click();
    await expect(ada.getByText(`Collectif ${COLLECTIVE}`)).toBeVisible({ timeout: 20_000 });
    await expect(ada.getByRole("link", { name: `Q&R de ${COLLECTIVE}` })).toBeVisible();

    // bob n'est pas membre : il lit mais ne peut pas répondre
    await bob.goto(ada.url());
    await expect(bob.getByText(`Rejoignez le collectif ${COLLECTIVE} pour répondre.`)).toBeVisible();
    await bob.goto(`${collectiveUrl}?tab=qa`);
    await expect(bob.getByRole("button", { name: "Rejoindre" }).first()).toBeVisible();
    await expect(bob.getByRole("button", { name: "Poser une question" })).toHaveCount(0);

    // la question du collectif n'apparaît pas dans les Q&R publiques ; un visiteur lit sans compte
    await page.goto("/community?space=questions");
    await page.getByLabel("Rechercher dans les Questions & Réponses").fill(stamp);
    await expect(page.getByRole("article", { name: TITLE })).toBeVisible();
    await expect(page.getByText(/Riverpod ou Bloc/)).toHaveCount(0);
    await page.getByRole("article", { name: TITLE }).getByRole("button", { name: /Voter pour/ }).click();
    await page.waitForURL(/\/login\?next=%2Fcommunity/);
});

test("l'auteur supprime sa question", async () => {
    await ada.goto(questionUrl);
    await ada.getByRole("button", { name: "Supprimer" }).first().click();
    await ada.getByRole("button", { name: "Confirmer la suppression" }).click();
    await ada.waitForURL(/space=questions/);
    await ada.goto(questionUrl);
    await expect(ada.getByRole("heading", { name: "Question introuvable" })).toBeVisible();
});
