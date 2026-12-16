import { describe, expect, it } from "vitest";

import { accountInfoSchema, changePasswordSchema, passwordSchemaFor } from "./schemas";

describe("schémas du compte", () => {
    it("nettoie les espaces du prénom et du nom", () => {
        expect(accountInfoSchema.parse({ first_name: "  Ada ", last_name: "Lovelace " }))
            .toEqual({ first_name: "Ada", last_name: "Lovelace" });
    });

    it("refuse un prénom de plus de 150 caractères", () => {
        expect(accountInfoSchema.safeParse({ first_name: "a".repeat(151), last_name: "" }).success).toBe(false);
    });

    const valid = { current_password: "Ancien-11!", new_password: "Nouveau-22!", confirm_password: "Nouveau-22!" };

    it("accepte un changement de mot de passe valide", () => {
        expect(changePasswordSchema.safeParse(valid).success).toBe(true);
    });

    it("exige une confirmation identique", () => {
        const r = changePasswordSchema.safeParse({ ...valid, confirm_password: "Autre-33!" });
        expect(r.success).toBe(false);
        expect(r.error?.issues[0].path).toEqual(["confirm_password"]);
    });

    it("refuse un nouveau mot de passe identique à l'actuel", () => {
        const r = changePasswordSchema.safeParse({ ...valid, new_password: "Ancien-11!", confirm_password: "Ancien-11!" });
        expect(r.success).toBe(false);
    });

    it("refuse un mot de passe faible", () => {
        expect(changePasswordSchema.safeParse({ ...valid, new_password: "faible", confirm_password: "faible" }).success).toBe(false);
    });

    it("permet de définir un premier mot de passe sans l'actuel (compte Google / GitHub)", () => {
        expect(passwordSchemaFor(false).safeParse({ ...valid, current_password: "" }).success).toBe(true);
        expect(changePasswordSchema.safeParse({ ...valid, current_password: "" }).success).toBe(false);
    });

    it("garde les règles du nouveau mot de passe sans mot de passe actuel", () => {
        expect(passwordSchemaFor(false).safeParse({ current_password: "", new_password: "faible", confirm_password: "faible" }).success).toBe(false);
    });
});
