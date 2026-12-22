import { expect, test, type Browser, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";
import { chooseOption } from "./helpers/select";

/**
 * Collectifs, contre le vrai backend : création, adhésion (ouvert, sur approbation, sur invitation),
 * discussions sociales (réactions, commentaires, épinglage), ressources, administration.
 */

const PREFIX = "e2ecol_";
const SHOTS = process.env.E2E_SCREENSHOTS;
const stamp = Date.now().toString(36);
const ADA = `${PREFIX}ada_${stamp}`;
const BOB = `${PREFIX}bob_${stamp}`;
const OPEN = `Django Kinshasa ${stamp}`;
const APPROVAL = `Data Goma ${stamp}`;
const PRIVATE = `Cercle CTO ${stamp}`;

test.describe.configure({ mode: "serial" });
test.setTimeout(150_000);
test.afterAll(() => deleteUsers(PREFIX));

let ada: Page;
let bob: Page;
let openUrl = "";

async function newUser(browser: Browser, username: string) {
    const page = await (await browser.newContext()).newPage();
    await signupAndVerify(page, username);
    return page;
}

async function createCollective(page: Page, name: string, mode: "Ouvert" | "Sur approbation" | "Sur invitation", rules = "") {
    const dialog = page.getByRole("dialog", { name: "Créer un collectif" });
    // Juste après l'inscription, une redirection client vers /home peut encore arriver, et le bouton
    // peut être cliqué avant l'hydratation : on réessaie jusqu'à l'ouverture de la fenêtre.
    await expect(async () => {
        if (!page.url().endsWith("/community")) await page.goto("/community", { waitUntil: "networkidle" });
        await page.getByRole("button", { name: "Créer un collectif" }).click();
        await expect(dialog).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 60_000 });
    await dialog.getByLabel("Nom du collectif").fill(name);
    await dialog.getByLabel("Accroche").fill(`Les développeurs ${name.split(" ")[0]} se retrouvent ici`);
    await dialog.locator("label").filter({ hasText: mode }).first().click();
    if (rules) await dialog.getByLabel("Règles", { exact: true }).fill(rules);
    await dialog.getByRole("button", { name: "Créer le collectif" }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible({ timeout: 60_000 }); // 1re compilation en dev : ~20 s
    return page.url();
}

test("ada crée un collectif ouvert et lance une discussion", async ({ browser }) => {
    ada = await newUser(browser, ADA);
    bob = await newUser(browser, BOB);

    openUrl = await createCollective(ada, OPEN, "Ouvert", "Soyez bienveillants\nPartagez vos sources");
    await expect(ada.getByText("Créateur", { exact: true })).toBeVisible();
    await expect(ada.getByRole("heading", { name: "Règles du collectif" })).toBeVisible();
    await expect(ada.getByRole("complementary", { name: "À propos du collectif" })).toContainText("Partagez vos sources");

    await ada.getByRole("button", { name: /Lancer une discussion/ }).click();
    const composer = ada.getByRole("region", { name: "Nouvelle discussion" });
    await composer.getByRole("button", { name: "Astuce" }).click();
    await composer.getByLabel("Titre de la discussion").fill("select_related ou prefetch_related ?");
    await composer.getByLabel("Contenu de la discussion").fill("Petit rappel pour éviter les requêtes N+1.");
    await composer.getByRole("button", { name: "Code" }).click();
    await composer.getByLabel("Nom du fichier").fill("views.py");
    await composer.getByLabel("Code", { exact: true }).fill("Post.objects.select_related('author')");
    await composer.getByRole("button", { name: "Publier" }).click();
    const post = ada.locator("article").filter({ hasText: "select_related ou prefetch_related ?" });
    await expect(post.getByText("views.py")).toBeVisible();
    await expect(ada.getByRole("tab", { name: /Discussions \(1\)/ })).toBeVisible();
});

test("bob rejoint depuis le catalogue, réagit et commente ; ada épingle", async () => {
    await bob.goto("/community");
    await bob.getByLabel("Rechercher un collectif").fill(stamp);
    const card = bob.locator("article").filter({ hasText: OPEN });
    await expect(card).toBeVisible();
    await card.getByRole("button", { name: "Rejoindre" }).click();
    await expect(card.getByRole("button", { name: `Quitter ${OPEN}` })).toBeVisible();
    await expect(card.getByText("2 membres")).toBeVisible();

    await bob.goto(openUrl);
    const post = bob.locator("article").filter({ hasText: "select_related ou prefetch_related ?" });
    await post.getByRole("button", { name: /J'aime/ }).click();
    await expect(post.getByRole("button", { name: "1 J'aime" })).toHaveAttribute("aria-pressed", "true");
    await post.getByLabel("Réagir à la discussion").fill("Merci, ça m'a fait gagner 200 requêtes !");
    await post.getByRole("button", { name: "Commenter", exact: true }).click();
    const thread = post.getByRole("list", { name: "Commentaires" });
    await expect(thread.getByText("Merci, ça m'a fait gagner 200 requêtes !")).toBeVisible();
    await expect(post.getByText("1 commentaire", { exact: true })).toBeVisible();

    // Comment Box : réaction puis réponse (un seul niveau)
    await thread.getByRole("button", { name: "Ajouter une réaction" }).first().click();
    const reacted = bob.waitForResponse((r) => r.url().endsWith("/reactions/"));
    await bob.getByRole("button", { name: "Réagir avec 🚀" }).click();
    expect((await reacted).status()).toBe(200);
    await expect(thread.getByRole("button", { name: "🚀 1" })).toHaveAttribute("aria-pressed", "true");
    await thread.getByRole("button", { name: "Répondre", exact: true }).first().click();
    await post.getByLabel(/Répondre à/).fill("Et avec prefetch_related, encore mieux.");
    const replied = bob.waitForResponse((r) => r.url().includes("/comments/") && r.request().method() === "POST");
    await post.getByRole("button", { name: "Répondre", exact: true }).last().click();
    expect((await replied).status()).toBe(201);
    await expect(post.getByText("2 commentaires", { exact: true })).toBeVisible();
    await expect(post.getByText("participe")).toBeVisible(); // pile d'avatars des participants
    // Un simple membre peut signaler la discussion, pas la gérer
    await post.getByRole("button", { name: "Options de la discussion" }).click();
    await expect(bob.getByRole("menuitem", { name: /Signaler/ })).toBeVisible();
    await expect(bob.getByRole("menuitem", { name: /Épingler|Supprimer/ })).toHaveCount(0);
    await bob.keyboard.press("Escape");

    // Ressource partagée par un membre
    await bob.getByRole("tab", { name: "Ressources" }).click();
    await bob.getByRole("button", { name: "Partager une ressource" }).click();
    await bob.getByLabel("Titre de la ressource").fill("Documentation Django");
    await bob.getByLabel("Lien").fill("https://docs.djangoproject.com/fr/");
    await bob.locator("form").getByRole("button", { name: "Partager", exact: true }).click();
    await expect(bob.getByRole("link", { name: /Documentation Django/ })).toBeVisible();

    // Ada (créatrice) épingle la discussion ; les membres actifs apparaissent
    await ada.reload();
    const adaPost = ada.locator("article").filter({ hasText: "select_related ou prefetch_related ?" });
    await adaPost.getByRole("button", { name: "Options de la discussion" }).click();
    await ada.getByRole("menuitem", { name: "Épingler en tête" }).click(); // menu affiché dans un portail
    await expect(adaPost.getByText("Épinglée")).toBeVisible();
    await expect(ada.getByRole("heading", { name: "Membres actifs" })).toBeVisible();
    if (SHOTS) await ada.screenshot({ path: `${SHOTS}/collective.png`, fullPage: true });
});

test("collectif sur approbation : contenu verrouillé, demande puis acceptation", async () => {
    const url = await createCollective(ada, APPROVAL, "Sur approbation");
    await bob.goto(url);
    await expect(bob.getByText(`Espace réservé aux membres de ${APPROVAL}`)).toBeVisible();
    await bob.getByRole("button", { name: "Demander à rejoindre" }).first().click();
    await expect(bob.getByRole("button", { name: /Demande envoyée/ }).first()).toBeVisible();

    await ada.goto(url);
    await ada.getByRole("tab", { name: /Membres/ }).click();
    await ada.getByRole("button", { name: `Accepter ${BOB}` }).click();
    await expect(ada.getByRole("tab", { name: "Membres (2)" })).toBeVisible();

    // Ada nomme bob modérateur
    await chooseOption(ada, ada.getByLabel(`Rôle de ${BOB}`), "Modérateur");
    await expect(ada.getByLabel(`Rôle de ${BOB}`)).toHaveText("Modérateur");

    await bob.reload();
    await expect(bob.getByRole("button", { name: /Lancer une discussion/ })).toBeVisible();
});

test("collectif sur invitation : invisible, puis invitation acceptée depuis Mes activités", async () => {
    const url = await createCollective(ada, PRIVATE, "Sur invitation");
    const slug = new URL(url).pathname;
    await bob.goto(slug);
    await expect(bob.getByRole("heading", { name: "Collectif introuvable" })).toBeVisible();

    await ada.getByRole("tab", { name: /Membres/ }).click();
    await ada.getByPlaceholder("Inviter par nom d'utilisateur").fill(BOB);
    await ada.getByRole("button", { name: "Inviter", exact: true }).click();
    await expect(ada.getByText(`Invitation envoyée à @${BOB}.`)).toBeVisible();

    await bob.goto("/activites/collectifs");
    const invitations = bob.getByRole("region", { name: /Invitations/ });
    await expect(invitations.getByText(PRIVATE)).toBeVisible();
    if (SHOTS) await bob.screenshot({ path: `${SHOTS}/community.png`, fullPage: true });
    await invitations.getByRole("button", { name: "Accepter" }).click();
    await expect(bob.getByRole("heading", { level: 1, name: PRIVATE })).toBeVisible();
    await expect(bob.getByRole("button", { name: `Quitter ${PRIVATE}` })).toBeVisible();
});

test("la créatrice archive puis supprime ; un visiteur lit un collectif ouvert", async ({ page }) => {
    await page.goto(openUrl);
    await expect(page.locator("article").filter({ hasText: "select_related ou prefetch_related ?" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Lancer une discussion/ })).toHaveCount(0);
    await page.getByRole("button", { name: "Rejoindre" }).first().click();
    await page.waitForURL(/\/login\?next=%2Fcommunity/);

    await ada.goto(openUrl);
    await ada.getByRole("tab", { name: /Présentation/ }).click();
    await ada.getByRole("button", { name: "Archiver le collectif" }).click();
    await expect(ada.getByText(/Ce collectif est archivé/)).toBeVisible();
    await ada.getByRole("button", { name: "Supprimer le collectif" }).click();
    await ada.getByRole("button", { name: "Confirmer : supprimer définitivement" }).click();
    await ada.waitForURL(/\/community$/);
});
