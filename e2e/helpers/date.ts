import type { Locator, Page } from "@playwright/test";

/**
 * Sélecteur de date de la plateforme (components/shared/DatePicker) : ouvre le
 * Popover depuis son déclencheur, navigue jusqu'à l'année puis choisit la cellule.
 */
async function navigate(page: Page, trigger: Locator, year: number, mode: "month" | "year") {
    await trigger.click();
    // Seul le popover ouvert : le précédent peut encore jouer son animation de fermeture.
    const popover = page.locator("[data-slot=popover-content][data-open]");
    const heading = popover.locator("p").first();
    for (let i = 0; i < 40; i++) {
        const first = Number((await heading.textContent())?.match(/\d{4}/)?.[0]);
        const last = mode === "month" ? first : first + 11;
        if (year >= first && year <= last) break;
        const back = year < first;
        const name = mode === "month"
            ? (back ? "Année précédente" : "Année suivante")
            : (back ? "Années précédentes" : "Années suivantes");
        await popover.getByRole("button", { name }).click();
    }
    return popover;
}

/** Choisit un mois, ex. `pickMonth(page, page.locator("#exp-start"), 2022, "mars")`. */
export async function pickMonth(page: Page, trigger: Locator, year: number, month: string) {
    const popover = await navigate(page, trigger, year, "month");
    await popover.getByRole("button", { name: `${month} ${year}`, exact: true }).click();
}

/** Choisit une année, ex. `pickYear(page, page.locator("#edu-start"), 2018)`. */
export async function pickYear(page: Page, trigger: Locator, year: number) {
    const popover = await navigate(page, trigger, year, "year");
    await popover.getByRole("button", { name: String(year), exact: true }).click();
}
