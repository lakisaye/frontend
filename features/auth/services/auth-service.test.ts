import { afterEach, describe, expect, it, vi } from "vitest";

import {
    checkPasswordResetCode,
    getAuthSession,
    logoutService,
    requestPasswordReset,
    resetPassword,
} from "./auth-service";

function json(status: number, body: unknown) {
    return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

/** 1er appel = récupération du jeton CSRF (requêtes non-GET), puis la réponse voulue. */
function stubFetch(...responses: Response[]) {
    const fetchMock = vi.fn();
    fetchMock.mockResolvedValueOnce(json(200, { csrfToken: "t" }));
    for (const r of responses) fetchMock.mockResolvedValueOnce(r);
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

const pendingReset = { status: 401, data: { flows: [{ id: "password_reset_by_code", is_pending: true }] }, meta: { is_authenticated: false } };

describe("auth-service", () => {
    it("getAuthSession renvoie null quand personne n'est connecté", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(401, { status: 401, meta: { is_authenticated: false } })));
        await expect(getAuthSession()).resolves.toBeNull();
    });

    it("logoutService considère le 401 d'allauth comme un succès", async () => {
        const fetchMock = stubFetch(json(401, { status: 401 }));
        await expect(logoutService()).resolves.toBeUndefined();
        expect(fetchMock.mock.calls[1][1].method).toBe("DELETE");
    });

    it("requestPasswordReset réussit sur le flow password_reset_by_code en attente", async () => {
        stubFetch(json(401, pendingReset));
        await expect(requestPasswordReset("ada@example.com")).resolves.toBeUndefined();
    });

    it("requestPasswordReset remonte les autres erreurs", async () => {
        stubFetch(json(400, { status: 400, errors: [{ message: "Email invalide", code: "invalid", param: "email" }] }));
        await expect(requestPasswordReset("x")).rejects.toMatchObject({ status: 400 });
    });

    it("checkPasswordResetCode envoie le code dans l'en-tête X-Password-Reset-Key", async () => {
        const fetchMock = vi.fn().mockResolvedValue(json(200, { status: 200 }));
        vi.stubGlobal("fetch", fetchMock);
        await checkPasswordResetCode("123456");
        const headers = fetchMock.mock.calls[0][1].headers as Headers;
        expect(headers.get("X-Password-Reset-Key")).toBe("123456");
    });

    it("resetPassword accepte le 401 (réinitialisé, reconnexion requise)", async () => {
        stubFetch(json(401, { status: 401 }));
        await expect(resetPassword("123456", "Nouveau-77!")).resolves.toBeUndefined();
    });

    it("resetPassword remonte le 409 (demande expirée)", async () => {
        stubFetch(json(409, { status: 409 }));
        await expect(resetPassword("123456", "Nouveau-77!")).rejects.toMatchObject({ status: 409 });
    });
});
