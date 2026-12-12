import { z } from "zod";

const forbiddenUsernames = ["admin", "root", "support", "moderator"];
export const registerSchema = z
    .object({
        username: z
            .string()
            .trim()
            .toLowerCase()
            .min(3, "Le nom d'utilisateur doit contenir au moins 3 caractères")
            .max(20, "Le nom d'utilisateur ne doit pas dépasser 20 caractères")
            .regex(/^[a-z0-9._]+$/, "Uniquement minuscules, chiffres, points et _"),
        email: z
            .email("entre un email correcte"),
        password: z
            .string()
            .min(8, "Le mot de passe doit contenir au moins 8 caractères")
            .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une majuscule")
            .regex(/[a-z]/, "Le mot de passe doit contenir au moins une minuscule")
            .regex(/[^A-Za-z0-9]/, "Le mot de passe doit contenir au moins un symbole"),
        password2: z
            .string()
            .min(8, "Le mot de passe doit contenir au moins 8 caractères")
    })
    .refine((data) => data.password === data.password2, {
        message: "Le mot de passe doivent être identique",
        path: ["password2"],
    })
    .refine((data) => !forbiddenUsernames.includes(data.username.toLowerCase()), {
        message: "Ce nom d'utilisateur est réservé",
        path: ["username"],
    }
    );

export const uniqueUsernameSchema = registerSchema.refine(
    async (username) => {
        // const exists = await checkUsernameInDatabase(username); // ta fonction BDD
        // return !exists;
    },
    { message: "Ce nom d'utilisateur est déjà utilisé" }
);
