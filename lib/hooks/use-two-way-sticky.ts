"use client";

import { useEffect, useRef } from "react";

type Mode = "fit" | "down" | "up";

/**
 * Colonne collante « dans les deux sens », pour un bloc plus haut que l'écran.
 *
 * Un simple `sticky top-20` colle le haut du bloc : son bas reste caché jusqu'à la
 * fin de la page. Ici le bloc défile avec la page, puis se colle par le bas en
 * descendant et par le haut en remontant — dès le premier pixel, dans les deux sens.
 *
 * Le navigateur fait tout le mouvement (position sticky) : le script n'agit qu'au
 * changement de sens. Il cale alors le bloc là où il est, grâce à un espaceur placé
 * juste avant lui, et bascule la contrainte : `top` (bas collé) en descendant,
 * `bottom` (haut collé) en remontant. Aucune mise à jour image par image.
 *
 * Le bloc doit être l'unique enfant d'un conteneur aussi haut que la colonne
 * (élément de grille étiré). Un bloc qui tient dans l'écran garde le `top` simple.
 */
export function useTwoWaySticky<T extends HTMLElement>({ top = 80, bottom = 16 }: { top?: number; bottom?: number } = {}) {
    const ref = useRef<T>(null);

    useEffect(() => {
        const el = ref.current;
        const container = el?.parentElement;
        if (!el || !container) return;

        // Espaceur : fixe la position « naturelle » du bloc sans l'empêcher de remonter
        // (une marge sur le bloc lui-même bloquerait le collage par le haut).
        const spacer = document.createElement("div");
        spacer.setAttribute("aria-hidden", "true");
        container.insertBefore(spacer, el);

        let height = el.offsetHeight;
        let lastY = window.scrollY;
        let mode: Mode | null = null;

        /** Bord collé de l'écran pour le mode courant (haut du bloc, en px). */
        const stuckTop = () => (mode === "down" ? window.innerHeight - height - bottom : top);

        const apply = (next: Mode, delta: number) => {
            const current = el.getBoundingClientRect().top;
            // Bloc collé au moment où le sens change : le défilement qui vient d'avoir lieu
            // aurait dû l'entraîner — on le rattrape pour qu'il reparte sans retard.
            const target = mode && mode !== "fit" && Math.abs(current - stuckTop()) < 1 ? current - delta : current;
            mode = next;
            if (next === "fit") {
                spacer.style.height = "";
                el.style.top = `${top}px`;
                el.style.bottom = "";
                return;
            }
            const room = Math.max(0, container.clientHeight - height);
            const offset = target - container.getBoundingClientRect().top;
            spacer.style.height = `${Math.min(Math.max(0, offset), room)}px`;
            const viewport = window.innerHeight;
            if (next === "down") {
                el.style.top = `${viewport - height - bottom}px`;
                el.style.bottom = "auto";
            } else {
                el.style.top = "auto";
                el.style.bottom = `${viewport - height - top}px`;
            }
        };

        const update = (force: boolean) => {
            const y = window.scrollY;
            const delta = y - lastY;
            lastY = y;
            if (height + top + bottom <= window.innerHeight) {
                if (force || mode !== "fit") apply("fit", 0);
                return;
            }
            const next: Mode = delta > 0 ? "down" : delta < 0 ? "up" : mode === "up" ? "up" : "down";
            if (force || next !== mode) apply(next, force ? 0 : delta);
        };

        const onScroll = () => update(false);
        const onResize = () => {
            height = el.offsetHeight;
            update(true);
        };
        const observer = new ResizeObserver(onResize);
        observer.observe(el);
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize);
        update(true);

        return () => {
            observer.disconnect();
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onResize);
            spacer.remove();
            el.style.top = "";
            el.style.bottom = "";
        };
    }, [top, bottom]);

    return ref;
}
