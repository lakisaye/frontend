import { api } from "@/lib/api/client";

import type { Me, MeUpdate } from "../types";

const ME = "/api/v1/accounts/me/";

export function getMe(signal?: AbortSignal) {
    return api.get<Me>(ME, { signal });
}

export function updateMe(data: MeUpdate) {
    return api.patch<Me>(ME, data);
}

/** Changement de mot de passe (allauth). Erreurs 400 : `errors[].param` = current_password | new_password. */
/** `currentPassword` vide : premier mot de passe d'un compte créé avec Google / GitHub. */
export function changePassword(currentPassword: string, newPassword: string) {
    return api.post<unknown>("/_allauth/browser/v1/account/password/change", {
        ...(currentPassword ? { current_password: currentPassword } : {}),
        new_password: newPassword,
    });
}
