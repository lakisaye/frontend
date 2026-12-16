import { z } from "zod";

export const accountInfoSchema = z.object({
    first_name: z.string().trim().max(150, "150 caractères maximum"),
    last_name: z.string().trim().max(150, "150 caractères maximum"),
});
export type AccountInfoValues = z.infer<typeof accountInfoSchema>;

const newPassword = z
    .string()
    .min(8, "Au moins 8 caractères")
    .regex(/[A-Z]/, "Au moins une majuscule")
    .regex(/[0-9]/, "Au moins un chiffre")
    .regex(/[^A-Za-z0-9]/, "Au moins un symbole");

/**
 * `hasPassword` faux : compte créé avec Google / GitHub, sans mot de passe ; on en
 * définit un (aucun mot de passe actuel à saisir).
 */
export const passwordSchemaFor = (hasPassword: boolean) => z
    .object({
        current_password: hasPassword ? z.string().min(1, "Saisissez votre mot de passe actuel") : z.string(),
        new_password: newPassword,
        confirm_password: z.string(),
    })
    .refine((data) => data.new_password === data.confirm_password, {
        message: "Les mots de passe ne correspondent pas",
        path: ["confirm_password"],
    })
    .refine((data) => !hasPassword || data.new_password !== data.current_password, {
        message: "Le nouveau mot de passe doit être différent de l'actuel",
        path: ["new_password"],
    });

export const changePasswordSchema = passwordSchemaFor(true);
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
