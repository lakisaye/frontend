import { execFileSync } from "node:child_process";
import path from "node:path";

import type { BrowserContext } from "@playwright/test";

/** Pilote backend/scripts/e2e_helper.py (dev uniquement) avec le Python du venv. */
const BACKEND_DIR = path.resolve(__dirname, "../../../backend");
const PYTHON = path.join(BACKEND_DIR, "venv", process.platform === "win32" ? "Scripts/python.exe" : "bin/python");

function helper(...args: string[]): string {
    return execFileSync(PYTHON, ["scripts/e2e_helper.py", ...args], { cwd: BACKEND_DIR, encoding: "utf-8" }).trim();
}

/** Code (e-mail ou réinitialisation) en attente dans la session Django du navigateur. */
export async function pendingCode(context: BrowserContext): Promise<string> {
    const cookie = (await context.cookies()).find((c) => c.name === "sessionid");
    if (!cookie) throw new Error("Pas de cookie sessionid");
    return helper("code", cookie.value).split(/\r?\n/).pop()!;
}

export function deleteUsers(prefix: string) {
    helper("cleanup", prefix);
}

/** Donne l'accès à la modération à un compte de test. */
export function makeStaff(username: string) {
    helper("staff", username);
}
