import { describe, expect, it } from "vitest";

import { loginPayload, loginSchema } from "./login-shema";

describe("loginPayload", () => {
    it("envoie un e-mail en minuscules et le choix « Se souvenir de moi »", () => {
        expect(loginPayload({ username: " Ada@Example.com ", password: "x", remember: false }))
            .toEqual({ email: "ada@example.com", password: "x", remember: false });
    });

    it("envoie un nom d'utilisateur sinon", () => {
        expect(loginPayload({ username: "Ada", password: "x", remember: true }))
            .toEqual({ username: "ada", password: "x", remember: true });
    });
});

describe("loginSchema", () => {
    it("exige l'identifiant et le mot de passe", () => {
        const result = loginSchema.safeParse({ username: " ", password: "", remember: true });
        expect(result.success).toBe(false);
    });
});
