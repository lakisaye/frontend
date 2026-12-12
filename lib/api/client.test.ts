import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "./client";
import { ApiError, getErrorMessage, getFieldErrors } from "./errors";

function jsonResponse(status: number, body: unknown) {
    return new Response(body === null ? null : JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
    });
}

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("api client", () => {
    it("renvoie le corps JSON d'une réponse 2xx", async () => {
        const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { id: "1" }));
        vi.stubGlobal("fetch", fetchMock);

        await expect(api.get("/api/v1/accounts/me/")).resolves.toEqual({ id: "1" });

        const [url, init] = fetchMock.mock.calls[0];
        expect(String(url)).toBe("http://api.test/api/v1/accounts/me/");
        expect(init.credentials).toBe("include");
    });

    it("ajoute le token CSRF aux requêtes qui modifient des données", async () => {
        const fetchMock = vi
            .fn()
            .mockResolvedValueOnce(jsonResponse(200, { csrfToken: "jeton" }))
            .mockResolvedValueOnce(jsonResponse(200, { ok: true }));
        vi.stubGlobal("fetch", fetchMock);

        await api.patch("/api/v1/accounts/me/", { first_name: "Ada" });

        const [, init] = fetchMock.mock.calls[1];
        const headers = init.headers as Headers;
        expect(headers.get("X-CSRFToken")).toBe("jeton");
        expect(headers.get("Content-Type")).toBe("application/json");
        expect(init.body).toBe(JSON.stringify({ first_name: "Ada" }));
    });

    it("lève une ApiError avec le statut et le corps en cas d'erreur", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(403, { detail: "Interdit." })));

        const error = await api.get("/x/").catch((e: unknown) => e);

        expect(error).toBeInstanceOf(ApiError);
        expect((error as ApiError).status).toBe(403);
        expect((error as ApiError).message).toBe("Interdit.");
    });

    it("lève une ApiError de statut 0 si le serveur est injoignable", async () => {
        vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

        const error = await api.get("/x/").catch((e: unknown) => e);

        expect((error as ApiError).isNetworkError).toBe(true);
        expect(getErrorMessage(error)).toMatch(/injoignable/);
    });

    it("gère les réponses 204 sans corps", async () => {
        const fetchMock = vi
            .fn()
            .mockResolvedValueOnce(jsonResponse(200, { csrfToken: "jeton" }))
            .mockResolvedValueOnce(new Response(null, { status: 204 }));
        vi.stubGlobal("fetch", fetchMock);

        await expect(api.delete("/x/")).resolves.toBeNull();
    });
});

describe("messages d'erreur", () => {
    it("lit les erreurs allauth", () => {
        const error = new ApiError(400, { errors: [{ message: "Mot de passe incorrect.", param: "password" }] });
        expect(error.message).toBe("Mot de passe incorrect.");
    });

    it("extrait les erreurs de champ DRF", () => {
        const error = new ApiError(400, { username: ["Déjà utilisé."], bio: ["Trop long."] });
        expect(getFieldErrors(error)).toEqual({ username: "Déjà utilisé.", bio: "Trop long." });
    });

    it("donne un message par défaut selon le statut", () => {
        expect(new ApiError(500, null).message).toMatch(/serveur/i);
        expect(getErrorMessage(new Error("x"))).toBe("Une erreur inattendue est survenue.");
    });
});
