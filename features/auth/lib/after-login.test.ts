import { beforeEach, describe, expect, it, vi } from "vitest";

const getOnboardingStatus = vi.fn();
const listSavedLogins = vi.fn();

vi.mock("@/features/onboarding/services/onboarding-service", () => ({ getOnboardingStatus }));
vi.mock("../services/saved-logins-service", () => ({ listSavedLogins }));

const { declineSaveLogin, destinationAfterPasswordLogin, homeAfterLogin } = await import("./after-login");

function memoryStorage() {
    const data = new Map<string, string>();
    return {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => void data.set(key, value),
        removeItem: (key: string) => void data.delete(key),
    };
}

beforeEach(() => {
    vi.stubGlobal("localStorage", memoryStorage());
    getOnboardingStatus.mockResolvedValue({ completed: true });
    listSavedLogins.mockResolvedValue([]);
});

describe("homeAfterLogin", () => {
    it("envoie vers l'onboarding tant qu'il n'est pas fait", async () => {
        getOnboardingStatus.mockResolvedValue({ completed: false });
        expect(await homeAfterLogin("/projects")).toBe("/onboarding");
    });

    it("respecte ?next= interne et refuse une URL externe", async () => {
        expect(await homeAfterLogin("/projects")).toBe("/projects");
        expect(await homeAfterLogin("https://evil.example")).toBe("/home");
    });
});

describe("destinationAfterPasswordLogin", () => {
    it("propose d'enregistrer un compte pas encore enregistré", async () => {
        expect(await destinationAfterPasswordLogin("ada", "/projects")).toBe("/save-login?next=%2Fprojects");
    });

    it("ne redemande pas si le compte est déjà enregistré sur l'appareil", async () => {
        listSavedLogins.mockResolvedValue([{ id: "1", username: "ada", is_current: true }]);
        expect(await destinationAfterPasswordLogin("ada", null)).toBe("/home");
    });

    it("ne redemande pas après « Pas maintenant » pour ce compte", async () => {
        declineSaveLogin("Ada");
        expect(await destinationAfterPasswordLogin("ada", null)).toBe("/home");
        expect(listSavedLogins).not.toHaveBeenCalled();
        // …mais le demande toujours pour un autre compte.
        expect(await destinationAfterPasswordLogin("grace", null)).toBe("/save-login?next=%2Fhome");
    });

    it("ne bloque pas l'utilisateur si la liste est indisponible", async () => {
        listSavedLogins.mockRejectedValue(new Error("réseau"));
        expect(await destinationAfterPasswordLogin("ada", null)).toBe("/home");
    });
});
