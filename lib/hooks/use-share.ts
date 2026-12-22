"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { toast } from "@/components/ui/toast";

/** Ce que l'on partage : l'adresse (relative ou absolue) et, pour la feuille native, un titre et une phrase. */
export type ShareData = {
    url: string;
    title?: string;
    text?: string;
};

/**
 * Résultat d'un partage :
 * - `shared` : la feuille de partage native s'est ouverte et l'utilisateur a choisi une appli ;
 * - `copied` : le navigateur ne sait pas partager, le lien a été copié ;
 * - `cancelled` : l'utilisateur a fermé la feuille native (on ne fait rien de plus) ;
 * - `manual` : ni partage ni presse-papiers (page non sécurisée…) : l'adresse a été proposée à la main.
 */
export type ShareOutcome = "shared" | "copied" | "cancelled" | "manual";

/** Durée du retour visuel « Lien copié » sur le bouton. */
const COPIED_FEEDBACK_MS = 2000;

export function absoluteUrl(url: string): string {
    return new URL(url, window.location.origin).toString();
}

/** Copie avec l'API moderne, puis avec l'ancienne méthode (pages http, anciens navigateurs). */
async function copyText(text: string): Promise<boolean> {
    try {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
            return true;
        }
    } catch {
        // Permission refusée ou contexte non sécurisé : on tente l'ancienne méthode.
    }
    try {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand("copy");
        area.remove();
        return ok;
    } catch {
        return false;
    }
}

function canShareNatively(data: globalThis.ShareData): boolean {
    if (typeof navigator === "undefined" || typeof navigator.share !== "function") return false;
    // canShare n'existe pas partout (anciens Safari) : sans lui, on tente le partage.
    try {
        return navigator.canShare ? navigator.canShare(data) : true;
    } catch {
        return false;
    }
}

/**
 * Bouton « Partager » : ouvre la feuille de partage native du système (mobile et ordinateur)
 * quand le navigateur la propose ; sinon copie le lien et l'annonce (toast + `copied` pour le bouton).
 *
 * À appeler directement dans le gestionnaire de clic : la feuille native exige un geste récent
 * de l'utilisateur, aucun `await` ne doit la précéder.
 */
export function useShare() {
    const [copied, setCopied] = useState(false);
    const busy = useRef(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => () => {
        if (timer.current) clearTimeout(timer.current);
    }, []);

    const copyFallback = useCallback(async (url: string): Promise<ShareOutcome> => {
        if (await copyText(url)) {
            setCopied(true);
            if (timer.current) clearTimeout(timer.current);
            timer.current = setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS);
            toast.add({ type: "success", title: "Lien copié", description: "Collez-le où vous voulez pour le partager.", timeout: 3000 });
            return "copied";
        }
        // Dernier recours : l'adresse est proposée, sélectionnée, pour une copie manuelle.
        window.prompt("Copiez ce lien pour le partager :", url);
        return "manual";
    }, []);

    const share = useCallback(async ({ url, title, text }: ShareData): Promise<ShareOutcome> => {
        if (busy.current) return "cancelled"; // Une feuille est déjà ouverte : un second appel échouerait.
        const href = absoluteUrl(url);
        const data: globalThis.ShareData = { url: href, ...(title ? { title } : {}), ...(text ? { text } : {}) };

        if (!canShareNatively(data)) return copyFallback(href);

        busy.current = true;
        try {
            await navigator.share(data);
            return "shared";
        } catch (err) {
            const name = err instanceof DOMException ? err.name : "";
            // Feuille fermée par l'utilisateur, ou déjà ouverte : surtout ne rien copier dans son dos.
            if (name === "AbortError" || name === "InvalidStateError") return "cancelled";
            // Refus du navigateur (iframe, geste expiré, données refusées…) : on copie à la place.
            return copyFallback(href);
        } finally {
            busy.current = false;
        }
    }, [copyFallback]);

    return { share, copied };
}
