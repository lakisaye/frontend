import { z } from "zod";

export const loginSchema = z.object({

    username: z
        .string()
        .trim()
        .toLowerCase()
        .min(3, "Le nom d'utilisateur doit contenir au moins 3 caractères")
        .max(20, "Le nom d'utilisateur ne doit pas dépasser 20 caractères")
        .regex(/^[a-z0-9._]+$/, "Uniquement minuscules, chiffres, points et _"),

    password: z
        .string()
        .trim()
        .min(1, "Le mot de passe doit comporter au moins 8 caractères"),

    // rememberme: z
    //     .boolean()
});