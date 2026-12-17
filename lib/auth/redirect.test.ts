import { describe, expect, it } from "vitest";

import { isPublicRoute, loginUrlFor, safeNextPath } from "./redirect";

describe("redirections d'authentification", () => {
    it("reconnaît les routes publiques et leurs sous-chemins", () => {
        expect(isPublicRoute("/login")).toBe(true);
        expect(isPublicRoute("/technologies")).toBe(true);
        expect(isPublicRoute("/terms")).toBe(true);
        expect(isPublicRoute("/privacy")).toBe(true);
        expect(isPublicRoute("/technologies/python")).toBe(true);
        expect(isPublicRoute("/home")).toBe(false);
        expect(isPublicRoute("/loginx")).toBe(false);
        // Profils : publics par nom d'utilisateur, mais « mon profil » reste privé
        expect(isPublicRoute("/profile/ada")).toBe(true);
        expect(isPublicRoute("/profile")).toBe(false);
        expect(isPublicRoute("/profile/")).toBe(false);
        // Organisations : annuaire et pages publics, création privée
        expect(isPublicRoute("/organizations")).toBe(true);
        expect(isPublicRoute("/organizations/acme")).toBe(true);
        expect(isPublicRoute("/organizations/new")).toBe(false);
        // Offres d'emploi : liste et fiches publiques ; publier, modifier et le reste du module privés
        expect(isPublicRoute("/opportunites/emplois")).toBe(true);
        expect(isPublicRoute("/opportunites/emplois/6f1c7c2e-0b1a-4b7f-9c1d-2a3b4c5d6e7f")).toBe(true);
        expect(isPublicRoute("/opportunites/emplois/nouvelle")).toBe(false);
        expect(isPublicRoute("/opportunites/emplois/6f1c7c2e-0b1a-4b7f-9c1d-2a3b4c5d6e7f/modifier")).toBe(false);
        expect(isPublicRoute("/opportunites/missions")).toBe(true);
        expect(isPublicRoute("/opportunites/missions/6f1c7c2e-0b1a-4b7f-9c1d-2a3b4c5d6e7f")).toBe(true);
        expect(isPublicRoute("/opportunites/missions/nouvelle")).toBe(false);
        expect(isPublicRoute("/opportunites/missions/6f1c7c2e-0b1a-4b7f-9c1d-2a3b4c5d6e7f/modifier")).toBe(false);
        expect(isPublicRoute("/opportunites/missions/6f1c7c2e-0b1a-4b7f-9c1d-2a3b4c5d6e7f/gestion")).toBe(false);
        expect(isPublicRoute("/opportunites")).toBe(false);
        // Publication partagée : publique ; le fil (/home) reste privé
        expect(isPublicRoute("/posts/0c9f6e7a-1b2c-4d5e-8f90-123456789abc")).toBe(true);
        expect(isPublicRoute("/posts")).toBe(false);
        // Annuaire des développeurs : public
        expect(isPublicRoute("/members")).toBe(true);
        // Collectifs : lisibles sans compte (le contenu restreint est filtré par l'API)
        expect(isPublicRoute("/community")).toBe(true);
        expect(isPublicRoute("/community/django-kinshasa")).toBe(true);
        expect(isPublicRoute("/projects")).toBe(true);
        expect(isPublicRoute("/projects/biloko-pay")).toBe(true);
        // Catalogue d'API : public ; publication, mes API et collections privées
        expect(isPublicRoute("/explore")).toBe(true);
        expect(isPublicRoute("/explore/providers")).toBe(true);
        expect(isPublicRoute("/apis/kongo-pay")).toBe(true);
        expect(isPublicRoute("/explore/publish")).toBe(false);
        expect(isPublicRoute("/explore/my-apis")).toBe(false);
        expect(isPublicRoute("/explore/collections/abc")).toBe(false);
    });

    it("n'accepte que des chemins internes comme destination de retour", () => {
        expect(safeNextPath("/settings/account")).toBe("/settings/account");
        expect(safeNextPath("https://evil.com")).toBeNull();
        expect(safeNextPath("//evil.com")).toBeNull();
        expect(safeNextPath("/\\evil.com")).toBeNull();
        expect(safeNextPath(null)).toBeNull();
    });

    it("construit l'URL de connexion avec ?next pour une page privée", () => {
        expect(loginUrlFor("/settings/account")).toBe("/login?next=%2Fsettings%2Faccount");
        expect(loginUrlFor("/")).toBe("/login");
        expect(loginUrlFor("/login")).toBe("/login");
    });
});
