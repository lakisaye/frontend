import { z } from "zod";

/** Noms refusés aussi par le backend (ACCOUNT_USERNAME_BLACKLIST). */
const forbiddenUsernames = ["me", "admin", "root", "support", "moderator", "settings", "lakisaye"];

/**
 * Règles du mot de passe : les mêmes que la jauge affichée sous le champ
 * (8 caractères, une majuscule, un chiffre, un symbole) — ce que l'utilisateur voit
 * cocher en vert est exactement ce qui est exigé.
 */
export const PASSWORD_RULES = [
    { test: (value: string) => value.length >= 8, message: "Au moins 8 caractères." },
    { test: (value: string) => /[A-Z]/.test(value), message: "Ajoutez au moins une majuscule." },
    { test: (value: string) => /\d/.test(value), message: "Ajoutez au moins un chiffre." },
    { test: (value: string) => /[^A-Za-z0-9]/.test(value), message: "Ajoutez au moins un symbole (ex. ! ? @ #)." },
] as const;

export const registerSchema = z
    .object({
        username: z
            .string()
            .trim()
            .toLowerCase()
            .min(3, "Le nom d'utilisateur doit contenir au moins 3 caractères.")
            .max(20, "Le nom d'utilisateur ne doit pas dépasser 20 caractères.")
            .regex(/^[a-z0-9._]+$/, "Uniquement des lettres minuscules, des chiffres, des points et des _.")
            .refine((value) => !forbiddenUsernames.includes(value), "Ce nom d'utilisateur est réservé."),
        email: z
            .string()
            .trim()
            .toLowerCase()
            .min(1, "Saisissez votre adresse e-mail.")
            .pipe(z.email("Adresse e-mail invalide (ex. vous@domaine.com).")),
        password: z.string().superRefine((value, ctx) => {
            if (!value) {
                ctx.addIssue({ code: "custom", message: "Choisissez un mot de passe." });
                return;
            }
            const failed = PASSWORD_RULES.find((rule) => !rule.test(value));
            if (failed) ctx.addIssue({ code: "custom", message: failed.message });
        }),
        password2: z.string().min(1, "Confirmez votre mot de passe."),
        // Obligatoire (vérifié aussi par le serveur) : le bouton reste grisé tant que la case est vide.
        terms: z.boolean().refine((value) => value, {
            message: "Vous devez accepter les conditions d'utilisation et la politique de confidentialité.",
        }),
    })
    .refine((data) => !data.password2 || data.password === data.password2, {
        message: "Les deux mots de passe ne sont pas identiques.",
        path: ["password2"],
    });

export type RegisterValues = z.infer<typeof registerSchema>;
