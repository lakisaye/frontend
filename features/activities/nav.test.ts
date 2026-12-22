import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { isPublicRoute } from "@/lib/auth/redirect";

import { ACTIVITY_HOME, ACTIVITY_SECTIONS, sectionById, sectionFor } from "./nav";
import { LEGACY_REDIRECTS } from "./redirects";

const routeFile = (href: string) => join(process.cwd(), "app", "(dashboard)", ...href.split("/").filter(Boolean), "page.tsx");

describe("tableau de bord Mes activités", () => {
    it("chaque section a un identifiant et une adresse uniques, et sa page", () => {
        const ids = ACTIVITY_SECTIONS.map((s) => s.id);
        const hrefs = ACTIVITY_SECTIONS.map((s) => s.href);
        expect(new Set(ids).size).toBe(ids.length);
        expect(new Set(hrefs).size).toBe(hrefs.length);
        for (const href of [ACTIVITY_HOME.href, ...hrefs]) expect(existsSync(routeFile(href)), href).toBe(true);
    });

    it("retrouve la section ouverte (et l'accueil par défaut)", () => {
        expect(sectionFor("/activites").id).toBe("home");
        expect(sectionFor("/activites/api").id).toBe("api");
        expect(sectionFor("/activites/profil-pro").id).toBe("profil-pro");
        expect(() => sectionById("inconnue")).toThrow();
    });

    it("est réservé aux membres connectés", () => {
        expect(isPublicRoute("/activites")).toBe(false);
        expect(isPublicRoute("/activites/collections")).toBe(false);
    });

    it("les anciennes adresses mènent à une section existante, sans page restante", () => {
        const hrefs = new Set(ACTIVITY_SECTIONS.map((s) => s.href));
        for (const { source, query, destination } of LEGACY_REDIRECTS) {
            expect(hrefs.has(destination), destination).toBe(true);
            // Une redirection sans condition remplace la page : elle ne doit plus exister.
            if (!query) expect(existsSync(routeFile(source)), source).toBe(false);
        }
    });

    it("les redirections conditionnelles passent avant la redirection générale", () => {
        const general = LEGACY_REDIRECTS.findIndex((r) => r.source === "/opportunites/activites" && !r.query);
        const specific = LEGACY_REDIRECTS.map((r, i) => (r.source === "/opportunites/activites" && r.query ? i : -1)).filter((i) => i >= 0);
        expect(Math.max(...specific)).toBeLessThan(general);
    });
});
