import { deflateSync } from "node:zlib";

import { expect, test } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";

/**
 * Module profiles, contre le vrai backend : édition de mon profil puis lecture
 * publique par un visiteur non connecté.
 */

const PREFIX = "e2epro_";
const SHOTS = process.env.E2E_SCREENSHOTS; // dossier optionnel pour des captures de contrôle

test.describe.configure({ mode: "serial" });
test.afterAll(() => deleteUsers(PREFIX));

/** PNG 600×400 uni, généré à la volée (pas de fichier binaire dans le dépôt). */
function pngBuffer(width = 600, height = 400): Buffer {
    const crcTable = Array.from({ length: 256 }, (_, n) => {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        return c >>> 0;
    });
    const crc = (buf: Buffer) => {
        let c = 0xffffffff;
        for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
        return (c ^ 0xffffffff) >>> 0;
    };
    const chunk = (type: string, data: Buffer) => {
        const len = Buffer.alloc(4);
        len.writeUInt32BE(data.length);
        const body = Buffer.concat([Buffer.from(type), data]);
        const sum = Buffer.alloc(4);
        sum.writeUInt32BE(crc(body));
        return Buffer.concat([len, body, sum]);
    };
    const header = Buffer.alloc(13);
    header.writeUInt32BE(width, 0);
    header.writeUInt32BE(height, 4);
    header.set([8, 2, 0, 0, 0], 8); // 8 bits, RGB
    const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(width * 3, 0).fill(Buffer.from([37, 99, 235]))]);
    const raw = Buffer.concat(Array.from({ length: height }, () => row));
    return Buffer.concat([
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        chunk("IHDR", header),
        chunk("IDAT", deflateSync(raw)),
        chunk("IEND", Buffer.alloc(0)),
    ]);
}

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
    await expect(page.getByAltText(`Photo de ${username}`)).toBeVisible({ timeout: 20_000 });

    // Compétences (catalogue technologies)
    await page.getByRole("button", { name: "Gérer les compétences" }).click();
    const picker = page.getByRole("combobox", { name: "Ajouter des technologies" });
    await picker.fill("Python");
    await page.getByRole("option", { name: /^Python/ }).first().click();
    await picker.fill("Django");
    await page.getByRole("option", { name: /^Django/ }).first().click();
    await picker.fill("PostgreSQL");
    await page.getByRole("option", { name: /^PostgreSQL/ }).first().click();
    await page.getByLabel("Niveau en Python").selectOption("expert");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    const skills = page.locator("#skills");
    await expect(skills.getByText("Python", { exact: true })).toBeVisible();
    await expect(skills.getByLabel("Expert")).toBeVisible();

    // Expérience (validation côté client puis enregistrement), dans son onglet
    await page.getByRole("tab", { name: /Expériences/ }).click();
    await page.locator("#experiences").getByRole("button", { name: "Ajouter une expérience" }).click();
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("Indiquez le poste")).toBeVisible();
    await page.locator("#exp-title").fill("Développeuse API");
    await page.locator("#exp-company").fill("Acme");
    await page.locator("#exp-start").fill("2022-03");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.locator("#experiences").getByText("Développeuse API")).toBeVisible();
    await expect(page.locator("#experiences").getByText("Actuel")).toBeVisible();

    // Formation, dans son onglet
    await page.getByRole("tab", { name: /Formations/ }).click();
    await page.locator("#educations").getByRole("button", { name: "Ajouter une formation" }).click();
    await page.locator("#edu-school").fill("Université de Kinshasa");
    await page.locator("#edu-degree").fill("Licence");
    await page.locator("#edu-start").fill("2018");
    await page.locator("#edu-end").fill("2021");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.locator("#educations").getByText("2018 – 2021")).toBeVisible();

    // Lien : le type est deviné depuis l'adresse ; un lien GitHub hors github.com est refusé par le backend
    await page.locator("#links").getByRole("button", { name: "Ajouter un lien" }).click();
    await page.locator("#link-url").fill("https://github.com/" + username);
    await expect(page.locator("#link-kind")).toHaveValue("github");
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
    await expect(page.getByRole("button", { name: "Modifier le profil" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Se connecter" })).toBeVisible();
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/profile-public.png`, fullPage: true });
    await context.close();
});

test("profil inconnu", async ({ page }) => {
    await page.goto("/profile/personne_inexistante");
    await expect(page.getByRole("heading", { name: "Profil introuvable" })).toBeVisible();
});
