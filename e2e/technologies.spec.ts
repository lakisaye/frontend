import { expect, test } from "@playwright/test";
import { chooseOption } from "./helpers/select";

/**
 * Catalogue des technologies, contre le vrai backend (données initiales
 * de la migration technologies.0002_seed_catalog).
 */

test.beforeEach(async ({ page }) => {
    await page.goto("/technologies");
    await expect(page.getByRole("heading", { name: "Catalogue des technologies" })).toBeVisible();
});

test("affiche les catégories et les technologies du backend", async ({ page }) => {
    const categories = page.getByRole("group", { name: "Catégories" });
    await expect(categories.getByRole("button", { name: /Backend/ })).toBeVisible();
    await expect(categories.getByRole("button", { name: /Mobile/ })).toBeVisible();

    await expect(page.getByText(/^\d+ technologies$/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Django", exact: true })).toBeVisible();
});

test("recherche une technologie", async ({ page }) => {
    await page.getByPlaceholder(/Rechercher/).fill("flutter");

    await expect(page.getByText("1 technologie", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Flutter" })).toBeVisible();
});

test("filtre par catégorie puis par type", async ({ page }) => {
    await page.getByRole("group", { name: "Catégories" }).getByRole("button", { name: /Mobile/ }).click();
    await expect(page.getByRole("heading", { name: "Flutter" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Django", exact: true })).toHaveCount(0);

    await chooseOption(page, page.getByRole("combobox", { name: "Type de technologie" }), "Plateforme");
    await expect(page.getByRole("heading", { name: "Android" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Flutter" })).toHaveCount(0);
});

test("affiche un état vide sans résultat", async ({ page }) => {
    await page.getByPlaceholder(/Rechercher/).fill("zzzz-introuvable");
    await expect(page.getByText("Aucune technologie ne correspond à ces critères.")).toBeVisible();
});
