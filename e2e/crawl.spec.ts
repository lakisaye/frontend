import { expect, test, type Page } from "@playwright/test";

import { signupAndVerify } from "./helpers/auth";
import { deleteUsers } from "./helpers/backend";

/** Parcours de toutes les pages, anonyme puis connecté : aucune erreur JS, console ni réponse 5xx. */

const API = process.env.E2E_API_URL ?? "http://localhost:8001";
const PREFIX = "e2ecrawl_";
test.setTimeout(600_000);
test.afterAll(() => deleteUsers(PREFIX));

async function first(path: string, key: string): Promise<string | null> {
    const res = await fetch(`${API}/api/v1/${path}`);
    if (!res.ok) return null;
    const data = await res.json();
    const rows = Array.isArray(data) ? data : data.results;
    return rows?.[0]?.[key] ?? null;
}

async function routes() {
    const [api, project, org, collective, question, post, user] = await Promise.all([
        first("apis/", "slug"), first("projects/", "slug"), first("organizations/", "slug"),
        first("collectives/", "slug"), first("qa/questions/", "id"), first("posts/", "id"), first("social/members/", "username"),
    ]);
    return [
        "/home", "/community", "/members", "/projects", "/organizations", "/technologies", "/notifications",
        "/explore", "/explore/providers", "/explore/my-apis", "/explore/collections", "/explore/publish", "/explore/playground",
        "/profile", "/settings", "/settings/account", "/settings/security", "/settings/connections", "/settings/devices", "/organizations/new", "/echanges", "/opportunites",
        "/opportunites/emplois", "/opportunites/missions", "/opportunites/equipes",
        api && `/apis/${api}`, project && `/projects/${project}`, org && `/organizations/${org}`,
        collective && `/community/${collective}`, question && `/community/questions/${question}`,
        post && `/posts/${post}`, user && `/profile/${user}`,
        "/apis/n-existe-pas", "/projects/n-existe-pas",
    ].filter(Boolean) as string[];
}

async function crawl(page: Page, label: string) {
    const problems: string[] = [];
    let current = "";
    page.on("pageerror", (err) => problems.push(`[${label}] ${current} pageerror: ${err.message.slice(0, 160)}`));
    page.on("console", (msg) => {
        if (msg.type() !== "error") return;
        const text = msg.text();
        if (/status of (401|403|404)/.test(text)) return; // refus attendus (anonyme, 404 volontaires)
        problems.push(`[${label}] ${current} console: ${text.slice(0, 160)}`);
    });
    page.on("response", (res) => {
        if (res.status() >= 500) problems.push(`[${label}] ${current} HTTP ${res.status()} ${res.url()}`);
    });
    for (const path of await routes()) {
        current = path;
        await page.goto(path, { waitUntil: "networkidle", timeout: 60_000 });
        await page.waitForTimeout(500);
    }
    return problems;
}

test("parcours anonyme et connecté sans erreur", async ({ browser }) => {
    const anon = await (await browser.newContext()).newPage();
    const problems = await crawl(anon, "anonyme");

    const member = await (await browser.newContext()).newPage();
    await signupAndVerify(member, `${PREFIX}${Date.now().toString(36)}`);
    problems.push(...(await crawl(member, "connecté")));

    console.log(problems.length ? problems.join("\n") : "Aucune erreur sur les pages parcourues.");
    expect(problems).toEqual([]);
});
