"use client";

import { useState } from "react";

/** Copie dans le presse-papiers, avec retour « Copié » pendant 1,5 s sur la clé copiée. */
export function useCopy() {
    const [copied, setCopied] = useState<string | null>(null);
    const copy = (text: string, key: string) => {
        void navigator.clipboard?.writeText(text).then(() => {
            setCopied(key);
            setTimeout(() => setCopied(null), 1500);
        });
    };
    return { copied, copy };
}
