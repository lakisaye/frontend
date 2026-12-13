import { defineConfig, devices } from "@playwright/test";

/**
 * Tests de bout en bout (navigateur réel, front + backend réels).
 *
 * Prérequis : le backend Django doit tourner sur http://localhost:8000.
 * Le front est démarré automatiquement (ou réutilisé s'il tourne déjà).
 *
 *   pnpm test:e2e
 */
// E2E_BASE_URL : viser un autre front déjà lancé (ex. build de production sur :3001).
const BASE_URL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  // Le serveur de dev compile les routes à la demande : 5 s par défaut ne suffisent pas toujours sous charge.
  expect: { timeout: 10_000 },
  fullyParallel: false,
  // Un seul worker : les specs écrivent sur le même serveur Django de dev (inscriptions,
  // hachage de mots de passe, images) ; en parallèle elles le saturent et échouent par timeout.
  workers: 1,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: process.env.E2E_BASE_URL ? undefined : {
    command: "pnpm dev",
    url: "http://localhost:3000/login",
    reuseExistingServer: true,
    // La première compilation de `next dev` est lente sur ce poste :
    // lancer `pnpm dev` à part avant `pnpm test:e2e` est plus fiable.
    timeout: 600_000,
  },
});
