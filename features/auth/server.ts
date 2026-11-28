import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export async function redirectAuthenticatedUser() {
    const sessionCookie = (await cookies()).get("sessionid");

    if (!sessionCookie) {
        return;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
        throw new Error("NEXT_PUBLIC_API_URL n'est pas configurée");
    }

    const response = await fetch(
        new URL("/_allauth/browser/v1/auth/session", apiUrl),
        {
            headers: {
                Accept: "application/json",
                Cookie: `${sessionCookie.name}=${sessionCookie.value}`,
            },
            cache: "no-store",
        }
    );

    if (response.status === 401) {
        return;
    }

    if (!response.ok) {
        throw new Error(`Impossible de vérifier la session (${response.status})`);
    }

    const body: unknown = await response.json();
    const meta = isRecord(body) && isRecord(body.meta) ? body.meta : null;

    if (!meta || typeof meta.is_authenticated !== "boolean") {
        throw new Error("Réponse de session invalide");
    }

    if (meta.is_authenticated) {
        redirect("/home");
    }
}
