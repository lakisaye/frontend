// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const toastAdd = vi.hoisted(() => vi.fn());
vi.mock("@/components/ui/toast", () => ({ toast: { add: toastAdd } }));

import { useShare } from "./use-share";

const nav = navigator as Navigator & { share?: unknown; canShare?: unknown; clipboard?: unknown };

function setNavigator(values: { share?: unknown; canShare?: unknown; clipboard?: unknown }) {
    for (const [key, value] of Object.entries(values)) {
        Object.defineProperty(nav, key, { value, configurable: true, writable: true });
    }
}

beforeEach(() => {
    toastAdd.mockReset();
    setNavigator({ share: undefined, canShare: undefined, clipboard: undefined });
});

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

describe("useShare", () => {
    it("ouvre la feuille native avec l'adresse absolue, le titre et le texte", async () => {
        const share = vi.fn().mockResolvedValue(undefined);
        setNavigator({ share, canShare: () => true });
        const { result } = renderHook(() => useShare());

        let outcome;
        await act(async () => { outcome = await result.current.share({ url: "/posts/42", title: "Publication de Ada", text: "Bonjour" }); });

        expect(outcome).toBe("shared");
        expect(share).toHaveBeenCalledWith({ url: `${window.location.origin}/posts/42`, title: "Publication de Ada", text: "Bonjour" });
        expect(result.current.copied).toBe(false);
        expect(toastAdd).not.toHaveBeenCalled();
    });

    it("ne copie rien quand l'utilisateur ferme la feuille native", async () => {
        const writeText = vi.fn();
        setNavigator({ share: vi.fn().mockRejectedValue(new DOMException("annulé", "AbortError")), clipboard: { writeText } });
        const { result } = renderHook(() => useShare());

        let outcome;
        await act(async () => { outcome = await result.current.share({ url: "/posts/42" }); });

        expect(outcome).toBe("cancelled");
        expect(writeText).not.toHaveBeenCalled();
    });

    it("copie le lien et l'annonce quand le navigateur ne sait pas partager", async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        setNavigator({ clipboard: { writeText } });
        const { result } = renderHook(() => useShare());

        let outcome;
        await act(async () => { outcome = await result.current.share({ url: "/apis/meteo" }); });

        expect(outcome).toBe("copied");
        expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/apis/meteo`);
        expect(result.current.copied).toBe(true);
        expect(toastAdd).toHaveBeenCalledWith(expect.objectContaining({ title: "Lien copié" }));
    });

    it("copie le lien quand le navigateur refuse le partage natif", async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        setNavigator({ share: vi.fn().mockRejectedValue(new DOMException("refusé", "NotAllowedError")), clipboard: { writeText } });
        const { result } = renderHook(() => useShare());

        let outcome;
        await act(async () => { outcome = await result.current.share({ url: "/posts/42" }); });

        expect(outcome).toBe("copied");
        expect(writeText).toHaveBeenCalledOnce();
    });

    it("propose le lien à copier à la main en dernier recours", async () => {
        setNavigator({ clipboard: { writeText: vi.fn().mockRejectedValue(new Error("non sécurisé")) } });
        Object.defineProperty(document, "execCommand", { value: () => false, configurable: true });
        const prompt = vi.spyOn(window, "prompt").mockReturnValue(null);
        const { result } = renderHook(() => useShare());

        let outcome;
        await act(async () => { outcome = await result.current.share({ url: "/posts/42" }); });

        expect(outcome).toBe("manual");
        expect(prompt).toHaveBeenCalledWith(expect.any(String), `${window.location.origin}/posts/42`);
    });
});
