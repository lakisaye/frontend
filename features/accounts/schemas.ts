import { z } from "zod";

export const accountInfoSchema = z.object({
    first_name: z.string().trim().max(150, "150 caractères maximum"),
    last_name: z.string().trim().max(150, "150 caractères maximum"),
});
export type AccountInfoValues = z.infer<typeof accountInfoSchema>;

export const changePasswordSchema = z
    .object({
        current_password: z.string().min(1, "Saisissez votre mot de passe actuel"),
        new_password: z
            .string()
            .min(8, "Au moins 8 caractères")
            .regex(/[A-Z]/, "Au moins une majuscule")
            .regex(/[0-9]/, "Au moins un chiffre")
            .regex(/[^A-Za-z0-9]/, "Au moins un symbole"),
        confirm_password: z.string(),
    })
    .refine((data) => data.new_password === data.confirm_password, {
        message: "Les mots de passe ne correspondent pas",
        path: ["confirm_password"],
    })
    .refine((data) => data.new_password !== data.current_password, {
        message: "Le nouveau mot de passe doit être différent de l'actuel",
        path: ["new_password"],
    });
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
