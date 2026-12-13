import { expect, test, type Browser, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";

/** qa+ : améliorations & bugs, vues dédoublonnées, réputation (Q&R et profil). */

const PREFIX = "e2eqp_";
const SHOTS = process.env.E2E_SCREENSHOTS;
const stamp = Date.now().toString(36);
const ADA = `${PREFIX}ada_${stamp}`;
const BOB = `${PREFIX}bob_${stamp}`;
const EVE = `${PREFIX}eve_${stamp}`;
const TITLE = `Celery perd des tâches au redémarrage ${stamp}`;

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

test("question, améliorations et bugs", async ({ browser }) => {
    ada = await newUser(browser, ADA);
    bob = await newUser(browser, BOB);
    eve = await newUser(browser, EVE);

    const dialog = ada.getByRole("dialog", { name: "Poser une question publique" });
    await expect(async () => {
        if (!/space=questions/.test(ada.url())) await ada.goto("/community?space=questions");
        await ada.getByRole("button", { name: "Poser une question" }).first().click();
        await expect(dialog).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 30_000 });
    await dialog.getByLabel("Titre").fill(TITLE);
    await dialog.getByLabel("Détails").fill("Après un redémarrage du worker, les tâches en cours disparaissent sans erreur.");
    await dialog.getByRole("button", { name: "Publier la question" }).click();
    await expect(ada.getByRole("heading", { level: 1, name: TITLE })).toBeVisible({ timeout: 40_000 });
    questionUrl = ada.url();

    // bob propose une amélioration
    await bob.goto(`${questionUrl}#ameliorations`);
    const form = bob.getByRole("form", { name: "Contribuer à l'écosystème" });
    await form.getByLabel("Titre").fill("Activer acks_late sur les tâches critiques");
    await form.getByRole("button", { name: "Impact fort" }).click();
    await form.getByRole("button", { name: "Publier l'amélioration" }).click();
    await expect(bob.getByRole("listitem", { name: "Activer acks_late sur les tâches critiques" })).toContainText("Impact fort");

    // eve signale un bug depuis le bouton de l'en-tête
    await eve.goto(questionUrl);
    await eve.getByRole("button", { name: "Signaler un bug" }).first().click();
    const eveForm = eve.getByRole("form", { name: "Contribuer à l'écosystème" });
    await eveForm.getByLabel("Titre").fill("Les tâches ETA sont rejouées deux fois");
    await eveForm.getByRole("button", { name: "Bloquant" }).click();
    await eveForm.getByRole("button", { name: "Enregistrer le signalement" }).click();
    const bug = eve.getByRole("listitem", { name: "Les tâches ETA sont rejouées deux fois" });
    await expect(bug).toContainText("Bloquant");
    await expect(bug).toContainText("À vérifier");
    await expect(eve.getByRole("tab", { name: "Améliorations & bugs (2)" })).toBeVisible();
    await expect(eve.getByRole("button", { name: "Supprimer « Activer acks_late sur les tâches critiques »" })).toHaveCount(0);

    // l'auteur de la question marque le bug corrigé
    await ada.goto(`${questionUrl}#ameliorations`);
    await ada.reload();
    const adaBug = ada.getByRole("listitem", { name: "Les tâches ETA sont rejouées deux fois" });
    await adaBug.getByRole("button", { name: "Marquer corrigé" }).click();
    await expect(adaBug).toContainText("Corrigé");
});

test("vues dédoublonnées et réputation", async () => {
    for (let i = 0; i < 3; i++) await bob.goto(questionUrl); // bob ne compte qu'une fois
    await bob.getByRole("textbox", { name: "Votre réponse" }).fill("Configurez task_acks_late=True et task_reject_on_worker_lost=True.");
    await bob.getByRole("button", { name: "Publier ma réponse" }).click();
    await expect(bob.getByRole("article", { name: `Réponse de ${BOB}` })).toBeVisible();

    await ada.goto(questionUrl);
    await expect(ada.getByText("2 vues")).toBeVisible(); // bob + eve ; l'auteure ne compte pas
    const answer = ada.getByRole("article", { name: `Réponse de ${BOB}` });
    await answer.getByRole("button", { name: /Voter pour/ }).click();
    await expect(answer.getByLabel("Score : 1")).toBeVisible();
    await answer.getByRole("button", { name: "Accepter cette réponse" }).click();
    await expect(answer.getByText("Solution acceptée").first()).toBeVisible();
    await ada.reload();
    await expect(ada.getByRole("article", { name: `Réponse de ${BOB}` }).getByLabel("Réputation 25")).toBeVisible(); // +10 +15

    await bob.goto("/profile");
    const card = bob.getByRole("region", { name: "Réputation Q&R" });
    await expect(card).toContainText("25");
    await expect(card).toContainText("Nouveau");
    await expect(card).toContainText("Encore 25 points pour devenir Contributeur");
    await expect(card).toContainText("1 acceptée");
    if (SHOTS) await bob.screenshot({ path: `${SHOTS}/qa-profile.png`, fullPage: true });

    await eve.goto(`/profile/${ADA}`);
    await expect(eve.getByRole("region", { name: "Réputation Q&R" })).toContainText("2"); // a accepté une réponse
    await ada.goto(`${questionUrl}#ameliorations`);
    await ada.reload();
    await expect(ada.getByRole("heading", { name: "Améliorations proposées & bugs signalés" })).toBeVisible();
    if (SHOTS) await ada.screenshot({ path: `${SHOTS}/qa-ecosystem.png`, fullPage: true });
});
