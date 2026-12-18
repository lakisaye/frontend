import { expect, test, type Browser, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";
import { pngBuffer } from "./helpers/images";
import { chooseOption } from "./helpers/select";

/**
 * Module organizations, contre le vrai backend : une propriétaire crée son organisation,
 * un membre demande à la rejoindre, part, puis est invité ; un visiteur anonyme consulte.
 */

const PREFIX = "e2eorg_";
const SHOTS = process.env.E2E_SCREENSHOTS;
const stamp = Date.now().toString(36);
const OWNER = `${PREFIX}own_${stamp}`;
const MEMBER = `${PREFIX}mem_${stamp}`;
const ORG_NAME = `Kivu Labs ${stamp}`;
const SLUG = `kivu-labs-${stamp}`;

test.describe.configure({ mode: "serial" });
test.setTimeout(120_000);
test.afterAll(() => deleteUsers(PREFIX));

let owner: Page;
let member: Page;

async function newUser(browser: Browser, username: string) {
    const page = await (await browser.newContext()).newPage();
    await signupAndVerify(page, username);
    return page;
}

test("la propriétaire crée et complète son organisation", async ({ browser }) => {
    owner = await newUser(browser, OWNER);
    member = await newUser(browser, MEMBER);

    await owner.goto("/organizations");
    await owner.getByRole("link", { name: "Créer une organisation" }).click();
    await owner.waitForURL("**/organizations/new");

    // Validation côté client
    await owner.getByRole("button", { name: "Créer l'organisation" }).click();
    await expect(owner.getByText("Le nom est obligatoire.")).toBeVisible();

    await owner.locator("#org-name").fill(ORG_NAME);
    await expect(owner.locator("#org-slug")).toHaveValue(SLUG); // identifiant proposé à partir du nom
    await chooseOption(owner, owner.locator("#org-kind"), "Startup");
    await chooseOption(owner, owner.locator("#org-size"), "11 à 50 personnes");
    await owner.locator("#org-tagline").fill("Des API de paiement pour l'Afrique centrale");
    await owner.locator("#org-description").fill("Nous construisons des API fiables et documentées.");
    await owner.locator("#org-website").fill("https://kivulabs.example");
    await owner.locator("#org-location").fill("Goma, RDC");
    await owner.locator("#org-founded").fill("2021");
    await owner.getByRole("combobox", { name: "Stack technique" }).fill("Djan");
    await owner.getByRole("option", { name: /Django/ }).first().click();
    await owner.getByRole("button", { name: "Créer l'organisation" }).click();

    await owner.waitForURL(`**/organizations/${SLUG}`);
    await expect(owner.getByRole("heading", { level: 1, name: ORG_NAME })).toBeVisible();
    await expect(owner.getByText("Fondée en 2021")).toBeVisible();
    await expect(owner.locator("aside").getByText("Django")).toBeVisible();
    await expect(owner.getByText("Propriétaire", { exact: true }).first()).toBeVisible();

    // Logo
    await owner.getByRole("button", { name: "Modifier", exact: true }).click();
    await owner.getByLabel("Fichier du logo").setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: pngBuffer() });
    await expect(owner.getByRole("img", { name: `Logo de ${ORG_NAME}` }).first()).toBeVisible({ timeout: 20_000 });
    await owner.getByRole("button", { name: "Annuler" }).click();
    await expect(owner.locator("header").getByRole("img", { name: `Logo de ${ORG_NAME}` })).toBeVisible();
});

test("un membre demande à rejoindre, la propriétaire accepte", async () => {
    await member.goto(`/organizations/${SLUG}`);
    await member.getByRole("button", { name: "Demander à rejoindre" }).click();
    await member.locator("#join-message").fill("Je code en Django depuis 3 ans.");
    await member.getByRole("button", { name: "Envoyer la demande" }).click();
    await expect(member.getByText("Demande envoyée")).toBeVisible();

    await owner.reload();
    await owner.getByRole("tab", { name: "Gestion" }).click();
    await expect(owner.getByText("« Je code en Django depuis 3 ans. »")).toBeVisible();
    await owner.getByRole("button", { name: new RegExp(`Accepter la demande de ${MEMBER}`) }).click();
    await owner.getByRole("tab", { name: /Membres/ }).click();
    await expect(owner.locator("section[aria-labelledby=members-title]").getByRole("link", { name: MEMBER, exact: true })).toBeVisible();

    // La propriétaire lui donne une fonction
    await owner.getByRole("button", { name: `Gérer ${MEMBER}` }).click();
    await owner.locator("#member-title").fill("Développeur backend");
    await owner.getByRole("button", { name: "Enregistrer" }).click();
    await expect(owner.getByText("Développeur backend")).toBeVisible();

    await member.reload();
    await expect(member.getByText("Membre", { exact: true }).first()).toBeVisible();
});

test("le membre part puis accepte une invitation", async () => {
    await member.getByRole("button", { name: "Quitter" }).click();
    await member.getByRole("button", { name: "Confirmer le départ" }).click();
    await expect(member.getByRole("button", { name: "Demander à rejoindre" })).toBeVisible();

    await owner.reload();
    await owner.getByRole("tab", { name: "Gestion" }).click();
    await owner.locator("#invite-username").fill("inconnu_" + stamp);
    await owner.getByRole("button", { name: "Envoyer l'invitation" }).click();
    await expect(owner.getByText("Aucun membre actif avec ce nom d'utilisateur.")).toBeVisible();
    await owner.locator("#invite-username").fill(MEMBER);
    await chooseOption(owner, owner.locator("#invite-role"), "Administrateur");
    await owner.getByRole("button", { name: "Envoyer l'invitation" }).click();
    await expect(owner.getByText(`Invitation envoyée à @${MEMBER}.`)).toBeVisible();
    await expect(owner.locator("#invitations-title")).toContainText("1");

    await member.goto("/organizations");
    await expect(member.getByText("Une invitation en attente")).toBeVisible();
    await member.getByRole("button", { name: `Accepter l'invitation de ${ORG_NAME}` }).click();
    await expect(member.getByRole("heading", { name: "Mes organisations" })).toBeVisible();
    await expect(member.getByRole("link", { name: new RegExp(`${ORG_NAME}.*Administrateur`) })).toBeVisible();

    // Le profil public du membre affiche l'organisation
    await member.goto(`/profile/${MEMBER}`);
    await expect(member.locator("#organizations").getByRole("link", { name: ORG_NAME })).toBeVisible();
    if (SHOTS) {
        await owner.goto(`/organizations/${SLUG}`);
        await owner.getByRole("tab", { name: /Membres/ }).click();
        await expect(owner.getByText("Administrateur").first()).toBeVisible();
        await owner.screenshot({ path: `${SHOTS}/org-owner.png`, fullPage: true });
    }
});

test("un visiteur anonyme parcourt l'annuaire et la page", async ({ page }) => {
    await page.goto("/organizations");
    await page.getByPlaceholder(/Rechercher par nom/).fill(stamp);
    await expect(page.getByText("1 organisation trouvée")).toBeVisible();
    await expect(page.getByRole("link", { name: "Créer une organisation" })).toHaveCount(0);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/org-directory.png`, fullPage: true });
    await page.getByRole("link", { name: ORG_NAME }).click();

    await page.waitForURL(`**/organizations/${SLUG}`);
    await expect(page.getByRole("heading", { level: 1, name: ORG_NAME })).toBeVisible();
    await expect(page.locator("header").filter({ hasText: ORG_NAME }).getByText("2 membres")).toBeVisible();
    await expect(page.getByRole("link", { name: "Se connecter pour rejoindre" })).toHaveAttribute(
        "href", `/login?next=${encodeURIComponent(`/organizations/${SLUG}`)}`,
    );
    await expect(page.getByRole("tab", { name: "Gestion" })).toHaveCount(0);

    // La création reste privée
    await page.goto("/organizations/new");
    await page.waitForURL(/\/login\?next=/);

    await page.goto("/organizations/nexiste-pas-" + stamp);
    await expect(page.getByRole("heading", { name: "Organisation introuvable" })).toBeVisible();
});

test("une organisation privée n'est visible que par ses membres", async ({ page }) => {
    await owner.goto(`/organizations/${SLUG}`);
    await owner.getByRole("button", { name: "Modifier", exact: true }).click();
    await owner.getByRole("radio", { name: /Privée/ }).check();
    await expect(owner.getByText("Accepter les demandes d'adhésion")).toBeHidden(); // sur invitation seulement
    await owner.getByRole("button", { name: "Enregistrer" }).click();
    await expect(owner.locator("header").filter({ hasText: ORG_NAME }).getByText("Privée")).toBeVisible();

    // Le membre (administrateur) la voit toujours
    await member.goto(`/organizations/${SLUG}`);
    await expect(member.getByRole("heading", { level: 1, name: ORG_NAME })).toBeVisible();

    // Un visiteur ne la trouve ni dans l'annuaire ni par son adresse
    await page.goto("/organizations");
    await page.getByPlaceholder(/Rechercher par nom/).fill(stamp);
    await expect(page.getByText("Aucune organisation ne correspond à votre recherche.")).toBeVisible();
    await page.goto(`/organizations/${SLUG}`);
    await expect(page.getByRole("heading", { name: "Organisation introuvable" })).toBeVisible();
});

test("la propriétaire supprime l'organisation", async () => {
    await owner.goto(`/organizations/${SLUG}`);
    await owner.getByRole("tab", { name: "Gestion" }).click();
    await owner.getByRole("button", { name: "Supprimer l'organisation" }).click();
    await owner.getByRole("button", { name: "Confirmer la suppression définitive" }).click();
    await owner.waitForURL(/\/organizations$/);
    await owner.goto(`/organizations/${SLUG}`);
    await expect(owner.getByRole("heading", { name: "Organisation introuvable" })).toBeVisible();
});
