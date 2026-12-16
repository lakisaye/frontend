import { describe, expect, it } from "vitest";

import {
    MASK, defaultAuth, draftFromCall, draftFromEndpoint, emptyDraft, fillPath, formatBytes, kv, pathTokens, resolvedUrl,
    toRequest, unsupportedAuth, type PlaygroundAuth,
} from "./playground";
import type { Endpoint, PlaygroundCall } from "./types";

const none: PlaygroundAuth = { type: "none", name: "", location: "header", value: "" };

const endpoint = (extra: Partial<Endpoint> = {}): Endpoint => ({
    id: "e1", method: "POST", path: "/accounts/{account}/payments", summary: "Créer un paiement", description: "",
    auth_required: true, position: 0, response_example: "",
    request_example: '{"amount":10}',
    parameters: [
        { name: "account", location: "path", type: "string", required: true, description: "", example: "acc_1" },
        { name: "lang", location: "query", type: "string", required: false, description: "", example: "fr" },
        { name: "debug", location: "query", type: "boolean", required: false, description: "", example: "" },
        { name: "X-Idempotency-Key", location: "header", type: "string", required: true, description: "", example: "" },
    ],
    status_codes: [],
    ...extra,
}) as Endpoint;

describe("paramètres de chemin", () => {
    it("trouve {id} et :id, sans doublon", () => {
        expect(pathTokens("/users/{id}/posts/:post/{id}")).toEqual(["id", "post"]);
    });

    it("remplace et encode, laisse les vides tels quels", () => {
        expect(fillPath("/users/{id}/files/:name", { id: "a b", name: "" })).toBe("/users/a%20b/files/:name");
    });
});

describe("brouillon", () => {
    it("part du bac à sable quand l'API en déclare un", () => {
        expect(emptyDraft({ sandbox_url: "https://sandbox.x.dev" }).target).toBe("sandbox");
        expect(emptyDraft({ sandbox_url: "" }).target).toBe("base");
    });

    it("se remplit depuis un endpoint documenté", () => {
        const draft = draftFromEndpoint({ sandbox_url: "" }, endpoint());
        expect(draft.method).toBe("POST");
        expect(draft.pathParams).toEqual({ account: "acc_1" });
        expect(draft.query.map((q) => [q.key, q.value, q.enabled])).toEqual([["lang", "fr", true], ["debug", "", false]]);
        expect(draft.headers.map((h) => [h.key, h.enabled])).toEqual([["X-Idempotency-Key", true]]);
        expect(draft.body).toBe('{\n  "amount": 10\n}');
    });

    it("pas de corps pour un GET", () => {
        expect(draftFromEndpoint({ sandbox_url: "" }, endpoint({ method: "GET" })).body).toBe("");
    });

    it("recharge un appel de l'historique en vidant les valeurs masquées", () => {
        const call = {
            target: "sandbox", method: "GET", path: "/payments/1", body: "",
            query: [{ key: "lang", value: "fr" }, { key: "token", value: MASK }],
            headers: [{ key: "X-Secret", value: MASK }],
        } as unknown as PlaygroundCall;
        const draft = draftFromCall(call);
        expect(draft.query.map((q) => q.value)).toEqual(["fr", ""]);
        expect(draft.headers[0].value).toBe("");
    });
});

describe("requête envoyée", () => {
    it("ne garde que les lignes actives et remplit le chemin", () => {
        const draft = { ...draftFromEndpoint({ sandbox_url: "" }, endpoint()), headers: [kv("X-A", "1"), kv("", "x"), kv("X-B", "2", false)] };
        const request = toRequest(draft, { type: "bearer", name: "", location: "header", value: "  tok " });
        expect(request.path).toBe("/accounts/acc_1/payments");
        expect(request.query).toEqual([{ key: "lang", value: "fr" }]);
        expect(request.headers).toEqual([{ key: "X-A", value: "1" }]);
        expect(request.auth).toMatchObject({ type: "bearer", value: "tok" });
    });

    it("n'envoie pas d'authentification sans clé, ni de corps en GET", () => {
        const request = toRequest({ ...emptyDraft(), body: "{}" }, { ...none, type: "api_key" });
        expect(request.auth?.type).toBe("none");
        expect(request.body).toBe("");
    });

    it("affiche l'URL sans révéler la clé", () => {
        const draft = { ...emptyDraft(), path: "/users/{id}", pathParams: { id: "42" }, query: [kv("q", "a b")] };
        const auth: PlaygroundAuth = { type: "api_key", name: "api_key", location: "query", value: "secret" };
        expect(resolvedUrl("https://api.x.dev/v1/", draft, auth)).toBe(`https://api.x.dev/v1/users/42?q=a+b&api_key=${MASK}`);
    });
});

describe("authentification par défaut", () => {
    it("suit la méthode déclarée", () => {
        expect(defaultAuth("api_key").type).toBe("api_key");
        expect(defaultAuth("oauth2").type).toBe("bearer");
        expect(defaultAuth("none").type).toBe("none");
        expect(unsupportedAuth("hmac") && unsupportedAuth("basic") && !unsupportedAuth("bearer")).toBe(true);
    });
});

it("formate les tailles", () => {
    expect([formatBytes(512), formatBytes(2048), formatBytes(3 * 1024 * 1024)]).toEqual(["512 o", "2,0 Ko", "3,0 Mo"]);
});
