import { expect, test } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";
import { pngBuffer } from "./helpers/images";
import { pickMonth, pickYear } from "./helpers/date";
import { chooseOption } from "./helpers/select";

/**
 * Module profiles, contre le vrai backend : édition de mon profil puis lecture
 * publique par un visiteur non connecté.
 */

const PREFIX = "e2epro_";
const SHOTS = process.env.E2E_SCREENSHOTS; // dossier optionnel pour des captures de contrôle

test.describe.configure({ mode: "serial" });
test.afterAll(() => deleteUsers(PREFIX));

const username = `${PREFIX}${Date.now().toString(36)}`;

test("je complète mon profil", async ({ page }) => {
    test.setTimeout(120_000);
    await signupAndVerify(page, username);
    await page.goto("/profile");
    await expect(page.getByRole("heading", { name: username })).toBeVisible();
    await expect(page.getByText("Complétez votre profil")).toBeVisible();

    // Informations générales
    await page.getByRole("button", { name: "Modifier le profil" }).click();
    await page.locator("#headline").fill("Développeuse backend Python");
    await page.locator("#company").fill("Lakisaye");
    await page.locator("#location").fill("Kinshasa");
    await page.locator("#bio").fill("Je conçois des API robustes et documentées. Passionnée par Django, les données et l'open source.");
    await page.getByRole("button", { name: "Violet" }).click();
    await page.getByText("Ouvert aux opportunités").click();
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("Développeuse backend Python")).toBeVisible();
    await expect(page.getByText("Disponible", { exact: true })).toBeVisible();

    // Photo
    await page.getByLabel("Fichier de la photo de profil").setInputFiles({
        name: "photo.png", mimeType: "image/png", buffer: pngBuffer(),
    });
    await expect(page.getByAltText(`Photo de ${username}`).first()).toBeVisible({ timeout: 20_000 });

    // Compétences (catalogue technologies)
    await page.getByRole("button", { name: "Gérer les compétences" }).click();
    const picker = page.getByRole("combobox", { name: "Ajouter des technologies" });
    await picker.fill("Python");
    await page.getByRole("option", { name: /^Python/ }).first().click();
    await picker.fill("Django");
    await page.getByRole("option", { name: /^Django/ }).first().click();
    await picker.fill("PostgreSQL");
    await page.getByRole("option", { name: /^PostgreSQL/ }).first().click();
    await picker.press("Tab"); // quitte le champ : les suggestions, qui recouvrent la liste des niveaux, se referment
    await chooseOption(page, page.getByLabel("Niveau en Python"), "Expert");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    const skills = page.locator("#skills");
    await expect(skills.getByText("Python", { exact: true })).toBeVisible();
    await expect(skills.getByLabel("Expert")).toBeVisible();

    // Compétence générale (onglet Compétences, second bloc) : niveau au curseur, au clavier
    await page.getByRole("tab", { name: /Compétences/ }).click();
    await expect(page.locator("#skills-detail").getByRole("heading", { name: "Compétences techniques" })).toBeVisible();
    await page.getByRole("button", { name: "Ajouter une compétence générale" }).click();
    await page.locator("#gs-name").fill("Gestion de projet");
    await chooseOption(page, page.locator("#gs-category"), "Gestion & management");
    const level = page.getByRole("slider", { name: "Estimez votre niveau" });
    await level.focus();
    await level.press("ArrowRight"); // Confirmé → Avancé
    await expect(page.getByRole("dialog").getByText("Référent, je gère les situations complexes.")).toBeVisible();
    await page.locator("#gs-description").fill("Pilotage agile d'équipes de cinq à huit personnes.");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    const generalSkills = page.locator("#general-skills");
    await expect(generalSkills.getByText("Gestion de projet")).toBeVisible();
    await expect(generalSkills.getByText("Avancé")).toBeVisible();
    // Pas de résumé dans la colonne de gauche
    await expect(page.locator("#skills").getByText("Gestion de projet")).toHaveCount(0);

    // Compétence clé (saisie libre), résumée dans la vue d'ensemble
    await page.getByRole("button", { name: "Ajouter une compétence clé" }).click();
    await page.locator("#ks-name").fill("Architecture d'API");
    await page.locator("#ks-description").fill("Conception d'API REST documentées et sécurisées.");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.locator("#key-skills").getByText("Architecture d'API")).toBeVisible();
    await page.getByRole("tab", { name: /Vue d'ensemble/ }).click();
    await expect(page.locator("#key-skills-overview").getByText("Architecture d'API")).toBeVisible();

    // Expérience (validation côté client puis enregistrement), dans son onglet
    await page.getByRole("tab", { name: /Expériences/ }).click();
    await page.locator("#experiences").getByRole("button", { name: "Ajouter une expérience" }).click();
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("Indiquez le poste")).toBeVisible();
    await page.locator("#exp-title").fill("Développeuse API");
    await page.locator("#exp-company").fill("Acme");
    await pickMonth(page, page.locator("#exp-start"), 2022, "mars");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.locator("#experiences").getByText("Développeuse API")).toBeVisible();
    await expect(page.locator("#experiences").getByText("Actuel")).toBeVisible();

    // Réalisation / distinction (onglet Expériences, second bloc)
    await page.getByRole("button", { name: "Ajouter une réalisation" }).click();
    await chooseOption(page, page.locator("#ach-kind"), "Distinction");
    await page.locator("#ach-title").fill("1er prix Hackathon Kinshasa");
    await page.locator("#ach-issuer").fill("Orange Digital Center");
    await pickYear(page, page.locator("#ach-year"), 2024);
    await page.getByRole("button", { name: "Enregistrer" }).click();
    const achievements = page.locator("#achievements");
    await expect(achievements.getByText("1er prix Hackathon Kinshasa")).toBeVisible();
    await expect(achievements.getByText(/Distinction · Orange Digital Center/)).toBeVisible();

    // Formation, dans son onglet
    await page.getByRole("tab", { name: /Formations/ }).click();
    await page.locator("#educations").getByRole("button", { name: "Ajouter une formation" }).click();
    await page.locator("#edu-school").fill("Université de Kinshasa");
    await page.locator("#edu-degree").fill("Licence");
    await pickYear(page, page.locator("#edu-start"), 2018);
    await pickYear(page, page.locator("#edu-end"), 2021);
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.locator("#educations").getByText("2018 – 2021")).toBeVisible();

    // Certification (onglet Formations, second bloc)
    await page.getByRole("button", { name: "Ajouter une certification ou formation" }).click();
    await page.locator("#cert-name").fill("AWS Certified Solutions Architect");
    await page.locator("#cert-issuer").fill("Amazon Web Services");
    await pickMonth(page, page.locator("#cert-issued"), 2021, "mai");
    await pickMonth(page, page.locator("#cert-expires"), 2024, "mai");
    await page.locator("#cert-credential-id").fill("AWS-ASA-0042");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    const certifications = page.locator("#certifications");
    await expect(certifications.getByText("AWS Certified Solutions Architect")).toBeVisible();
    await expect(certifications.getByText("Expirée")).toBeVisible();

    // Lien : le type est deviné depuis l'adresse ; un lien GitHub hors github.com est refusé par le backend
    await page.locator("#links").getByRole("button", { name: "Ajouter un lien" }).click();
    await page.locator("#link-url").fill("https://github.com/" + username);
    await expect(page.locator("#link-kind")).toHaveText("GitHub");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.locator("#links").getByText(`github.com/${username}`)).toBeVisible();

    await page.getByRole("tab", { name: /Vue d'ensemble/ }).click();
    await expect(page.locator("#journey").getByText("Développeuse API")).toBeVisible();
    await expect(page.getByText("Complétez votre profil")).toBeHidden(); // 100 %
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/profile-owner.png`, fullPage: true });
});

test("un visiteur non connecté voit le profil public, sans édition", async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`/profile/${username}`);

    await expect(page.getByRole("heading", { name: username })).toBeVisible();
    await expect(page.getByText("Développeuse backend Python")).toBeVisible();
    await expect(page.locator("#skills").getByText("Django", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: `github.com/${username}` })).toHaveAttribute("rel", /noopener/);
    await expect(page.locator("#key-skills-overview").getByText("Architecture d'API")).toBeVisible();
    await page.getByRole("tab", { name: /Compétences/ }).click();
    await expect(page.locator("#general-skills").getByText("Gestion de projet")).toBeVisible();
    await page.getByRole("tab", { name: /Expériences/ }).click();
    await expect(page.locator("#achievements").getByText("1er prix Hackathon Kinshasa")).toBeVisible();
    await expect(page.getByRole("button", { name: "Ajouter une réalisation" })).toHaveCount(0);
    await page.getByRole("tab", { name: /Formations/ }).click();
    await expect(page.locator("#certifications").getByText("AWS-ASA-0042")).toBeVisible();
    await expect(page.getByRole("button", { name: "Modifier le profil" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Se connecter" })).toBeVisible();
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/profile-public.png`, fullPage: true });
    await context.close();
});

test("profil inconnu", async ({ page }) => {
    await page.goto("/profile/personne_inexistante");
    await expect(page.getByRole("heading", { name: "Profil introuvable" })).toBeVisible();
});
