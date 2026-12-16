import { describe, expect, it } from "vitest";

import { ApiError } from "@/lib/api/errors";

import { reauthFlows } from "./security-service";

const reply = (status: number, authenticated: boolean, flows: string[]) =>
    new ApiError(status, { status, data: { flows: flows.map((id) => ({ id })) }, meta: { is_authenticated: authenticated } });

describe("reauthFlows", () => {
    it("liste les confirmations proposées pour une action sensible", () => {
        expect(reauthFlows(reply(401, true, ["reauthenticate", "mfa_reauthenticate", "password_reset_by_code"])))
            .toEqual(["reauthenticate", "mfa_reauthenticate"]);
    });

    it("accepte le code par e-mail pour un compte sans mot de passe", () => {
        expect(reauthFlows(reply(401, true, ["reauthenticate_by_code"]))).toEqual(["reauthenticate_by_code"]);
    });

    it("ignore une session expirée et les autres erreurs", () => {
        expect(reauthFlows(reply(401, false, ["login"]))).toEqual([]);
        expect(reauthFlows(reply(400, true, ["reauthenticate"]))).toEqual([]);
        expect(reauthFlows(new Error("réseau"))).toEqual([]);
    });
});
