"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

/** Copie dans le presse-papiers, avec retour « Copié » pendant 1,5 s. */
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

export function CodeBlock({ code, label }: { code: string; label: string }) {
    const { copied, copy } = useCopy();
    return (
        <div className="overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
            <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5 text-[11px] text-slate-400">
                <span className="font-mono">{label}</span>
                <button type="button" onClick={() => copy(code, label)} aria-label={`Copier ${label}`}
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-slate-800 hover:text-slate-100">
                    {copied === label ? <Check className="size-3" /> : <Copy className="size-3" />}
                    {copied === label ? "Copié" : "Copier"}
                </button>
            </div>
            <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-slate-100"><code>{code}</code></pre>
        </div>
    );
}
