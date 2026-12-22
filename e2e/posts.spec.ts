import { expect, test, type Browser, type Locator, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";
import { pngBuffer } from "./helpers/images";

/**
 * Module posts, contre le vrai backend : publier (texte, hashtags, image, code, question),
 * filtrer, réagir (j'aime, commentaire, enregistrement), modifier, supprimer, partager.
 */

const PREFIX = "e2epst_";
const SHOTS = process.env.E2E_SCREENSHOTS;
const stamp = Date.now().toString(36);
const AUTHOR = `${PREFIX}aut_${stamp}`;
const READER = `${PREFIX}lec_${stamp}`;
const TAG = `e2e${stamp}`;

test.describe.configure({ mode: "serial" });
test.setTimeout(120_000);
test.afterAll(() => deleteUsers(PREFIX));

let author: Page;
let reader: Page;
let permalink = "";

async function newUser(browser: Browser, username: string) {
    const page = await (await browser.newContext()).newPage();
    await signupAndVerify(page, username);
    return page;
}

const card = (page: Page, text: string): Locator => page.locator("article").filter({ hasText: text });

test("l'auteur publie un post avec hashtags et image, un extrait de code et une question", async ({ browser }) => {
    author = await newUser(browser, AUTHOR);
    reader = await newUser(browser, READER);

    await author.goto("/home");
    const composer = author.locator("#composer");
    await expect(composer.getByRole("button", { name: "Publier" })).toBeDisabled();

    await author.locator("#composer-input").fill(`Premier post ${stamp} : notre API de paiement est en bêta !`);
    await composer.getByLabel("Hashtags de la publication").fill(`#${TAG} #Django`);
    await composer.getByLabel("Hashtags de la publication").press("Enter"); // valide le dernier hashtag (combobox)
    await expect(composer.getByRole("button", { name: `Retirer #${TAG}` })).toBeVisible();
    await expect(composer.getByRole("button", { name: "Retirer #django" })).toBeVisible();
    await composer.getByLabel("Ajouter des images").setInputFiles({ name: "capture.png", mimeType: "image/png", buffer: pngBuffer() });
    await expect(composer.getByRole("img", { name: "Image 1" })).toBeVisible();
    await composer.getByRole("button", { name: "Publier" }).click();
    await expect(composer.getByRole("status")).toHaveText(/Publié/, { timeout: 20_000 });

    const first = card(author, `Premier post ${stamp}`);
    await expect(first).toBeVisible();
    await expect(first.getByRole("img", { name: "Image de la publication" })).toBeVisible();
    await expect(first.getByRole("button", { name: `#${TAG}` })).toBeVisible();
    await expect(author.getByRole("button", { name: new RegExp(`#${TAG}`) }).last()).toBeVisible(); // tendances

    // Extrait de code : le code est obligatoire
    await composer.getByRole("tab", { name: "Extrait de code" }).click();
    await author.locator("#composer-input").fill(`Astuce ${stamp} : pagination par curseur`);
    await composer.getByRole("button", { name: "Publier" }).click();
    await expect(composer.getByRole("alert")).toHaveText("Ajoutez l'extrait de code.");
    await composer.getByLabel("Nom du fichier").fill("pagination.py");
    await composer.getByLabel("Code", { exact: true }).fill("class FeedPagination(CursorPagination):\n    ordering = '-created_at'");
    await composer.getByRole("button", { name: "Publier" }).click();
    const snippet = card(author, `Astuce ${stamp}`);
    await expect(snippet.getByText("pagination.py")).toBeVisible();
    await expect(snippet.getByText("Extrait technique")).toBeVisible();

    // Question
    await composer.getByRole("tab", { name: "Question" }).click();
    await author.locator("#composer-input").fill(`Question ${stamp} : quel ORM pour du multi-tenant ?`);
    await composer.getByRole("button", { name: "Publier" }).click();
    await expect(card(author, `Question ${stamp}`).getByText("Question technique")).toBeVisible();

    // Recherche : seul filtre du fil (pas d'onglets) ; un #hashtag cliqué la remplit.
    await expect(author.getByRole("tablist", { name: "Filtrer le fil" })).toHaveCount(0);
    const searchBox = author.getByLabel("Rechercher dans les publications");
    await first.getByRole("button", { name: `#${TAG}` }).click();
    await expect(searchBox).toHaveValue(`#${TAG}`);
    await expect(card(author, `Astuce ${stamp}`)).toHaveCount(0);
    await expect(card(author, `Premier post ${stamp}`)).toBeVisible();
    await expect(author.getByRole("region", { name: "À découvrir" })).toBeVisible();
    if (SHOTS) await author.screenshot({ path: `${SHOTS}/home-feed.png`, fullPage: true });
    await searchBox.fill(`Question ${stamp}`);
    await expect(card(author, `Question ${stamp}`)).toBeVisible();
    await expect(card(author, `Astuce ${stamp}`)).toHaveCount(0);
    await searchBox.fill("");
    await expect(card(author, `Astuce ${stamp}`)).toBeVisible();
});

test("un lecteur aime, commente et enregistre", async () => {
    await reader.goto("/home");
    await reader.getByLabel("Rechercher dans les publications").fill(`Premier post ${stamp}`);
    const post = card(reader, `Premier post ${stamp}`);
    await expect(post).toBeVisible();

    await post.getByRole("button", { name: /J'aime/ }).click();
    await expect(post.getByRole("button", { name: "1 J'aime" })).toHaveAttribute("aria-pressed", "true");

    await post.getByRole("button", { name: /Commentaire/ }).click();
    await expect(post.getByText("Soyez le premier à commenter")).toBeVisible();
    await post.getByLabel("Ajouter un commentaire").fill("Bravo, hâte de tester !");
    await post.getByRole("button", { name: "Commenter", exact: true }).click();
    await expect(post.getByRole("list", { name: "Commentaires" }).getByText("Bravo, hâte de tester !")).toBeVisible();
    await expect(post.getByRole("button", { name: "1 Commentaire" })).toBeVisible();

    const savedResponse = reader.waitForResponse((r) => r.url().endsWith("/save/") && r.request().method() === "PUT");
    await post.getByRole("button", { name: "Enregistrer la publication" }).click();
    expect((await savedResponse).status()).toBe(200); // mise à jour optimiste : attendre le serveur avant de filtrer
    await expect(post.getByRole("button", { name: "Enregistrer la publication" })).toHaveAttribute("aria-pressed", "true");
    // Les publications enregistrées se retrouvent dans « Mes activités ».
    await reader.goto("/activites/publications");
    const saved = card(reader, `Premier post ${stamp}`);
    await expect(saved).toBeVisible();
    await expect(reader.locator("article")).toHaveCount(1);

    // Sur la publication d'un autre : signaler ou bloquer, mais ni modifier ni supprimer.
    await saved.getByRole("button", { name: "Options de la publication" }).click();
    await expect(reader.getByRole("menuitem", { name: "Signaler cette publication" })).toBeVisible();
    await expect(reader.getByRole("menuitem", { name: /Modifier|Supprimer/ })).toHaveCount(0);
    await reader.keyboard.press("Escape");

    // Partager : copie le lien permanent
    await saved.getByRole("link", { name: /il y a|à l'instant/ }).click();
    await reader.waitForURL(/\/posts\//);
    permalink = new URL(reader.url()).pathname;
});

test("l'auteur modifie son post, voit ses publications sur son profil et supprime une question", async () => {
    await author.goto("/home");
    const post = card(author, `Premier post ${stamp}`);
    await post.getByRole("button", { name: "Options de la publication" }).click();
    await author.getByRole("menuitem", { name: "Modifier" }).click(); // menu affiché dans un portail
    await author.locator("#edit-content").fill(`Premier post ${stamp} : notre API de paiement est disponible !`);
    await author.getByRole("dialog").getByRole("button", { name: "Enregistrer", exact: true }).click();
    await expect(post.getByText("disponible !")).toBeVisible();
    await expect(post.getByText("· modifiée")).toBeVisible();
    await expect(post.getByRole("button", { name: "1 J'aime" })).toBeVisible();

    const question = card(author, `Question ${stamp}`);
    await question.getByRole("button", { name: "Options de la publication" }).click();
    await author.getByRole("menuitem", { name: "Supprimer" }).click();
    await author.getByRole("alertdialog").getByRole("button", { name: "Supprimer" }).click();
    await expect(card(author, `Question ${stamp}`)).toHaveCount(0);

    await author.goto("/profile");
    await author.getByRole("tab", { name: "Publications" }).click();
    await expect(card(author, `Premier post ${stamp}`)).toBeVisible();
    await expect(card(author, `Astuce ${stamp}`)).toBeVisible();
    await expect(card(author, `Question ${stamp}`)).toHaveCount(0);
});

test("l'auteur répond à un commentaire et y réagit (Comment Box)", async () => {
    await author.goto("/home");
    await author.getByLabel("Rechercher dans les publications").fill(`Premier post ${stamp}`);
    const post = card(author, `Premier post ${stamp}`);
    await post.getByRole("button", { name: /Commentaire/ }).click();
    const thread = post.getByRole("list", { name: "Commentaires" });
    await expect(thread.getByText("Bravo, hâte de tester !")).toBeVisible();

    await thread.getByRole("button", { name: "Répondre", exact: true }).first().click();
    await post.getByLabel(/Répondre à/).fill("Merci, la bêta arrive vite.");
    const replied = author.waitForResponse((r) => r.url().includes("/comments/") && r.request().method() === "POST");
    await post.getByRole("button", { name: "Répondre", exact: true }).last().click();
    expect((await replied).status()).toBe(201);
    await expect(post.getByRole("button", { name: "2 Commentaires" })).toBeVisible();

    await thread.getByRole("button", { name: "Ajouter une réaction" }).first().click();
    const reacted = author.waitForResponse((r) => r.url().endsWith("/reactions/"));
    await author.getByRole("button", { name: "Réagir avec 🚀" }).click();
    expect((await reacted).status()).toBe(200);
    await expect(thread.getByRole("button", { name: "🚀 1" })).toHaveAttribute("aria-pressed", "true");
    if (SHOTS) await author.screenshot({ path: `${SHOTS}/comment-box.png`, fullPage: true });

    // Le lecteur voit la réponse (repliée sous son commentaire) et la réaction.
    await reader.goto(permalink);
    const readerPost = card(reader, `Premier post ${stamp}`);
    await readerPost.getByRole("button", { name: "1 réponse" }).click();
    await expect(readerPost.getByText("Merci, la bêta arrive vite.")).toBeVisible();
    await expect(readerPost.getByRole("button", { name: "🚀 1" })).toHaveAttribute("aria-pressed", "false");
});

test("un visiteur anonyme lit une publication partagée", async ({ page }) => {
    await page.goto(permalink);
    const post = card(page, `Premier post ${stamp}`);
    await expect(post).toBeVisible();
    await expect(post.getByText("Bravo, hâte de tester !")).toBeVisible(); // commentaires ouverts
    await expect(post.getByRole("link", { name: "Connectez-vous" })).toBeVisible();
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/post-public.png`, fullPage: true });

    await post.getByRole("button", { name: /J'aime/ }).click();
    await page.waitForURL(/\/login\?next=%2Fposts%2F/);

    await page.goto("/home");
    await page.waitForURL(/\/login/);
});
