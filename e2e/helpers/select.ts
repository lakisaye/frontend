import type { Locator, Page } from "@playwright/test";

/** Choisit une option d'un OptionSelect (Select shadcn) : ouvre le menu puis clique le libellé. */
export async function chooseOption(page: Page, trigger: Locator, label: string) {
    await trigger.click();
    await page.getByRole("option", { name: label, exact: true }).click();
}
