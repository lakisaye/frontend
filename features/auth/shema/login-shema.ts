import { z } from "zod";

/**
 * Connexion : le backend accepte le nom d'utilisateur OU l'adresse e-mail
 * (ACCOUNT_LOGIN_METHODS). On ne valide ici que la présence des champs : le format exact
 * est vérifié par le serveur, qui renvoie un message clair si ça ne correspond pas.
 */
export const loginSchema = z.object({
    username: z
        .string()
        .trim()
        .min(1, "Saisissez votre nom d'utilisateur ou votre adresse e-mail.")
        .max(254, "Identifiant trop long."),

    // Pas de trim : un mot de passe peut contenir des espaces.
    password: z
        .string()
        .min(1, "Saisissez votre mot de passe."),

    // « Se souvenir de moi » : cochée = 90 jours, décochée = jusqu'à la fermeture du navigateur.
    remember: z.boolean(),
});

export type LoginValues = z.infer<typeof loginSchema>;

/** Corps de la requête allauth : `email` si l'identifiant ressemble à une adresse, sinon `username`. */
export function loginPayload({ username, password, remember }: LoginValues) {
    const identifier = username.trim();
    return identifier.includes("@")
        ? { email: identifier.toLowerCase(), password, remember }
        : { username: identifier.toLowerCase(), password, remember };
}
