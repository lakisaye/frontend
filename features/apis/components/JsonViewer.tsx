"use client";

import { Check, Copy } from "lucide-react";
import type { ReactNode } from "react";

import { useCopy } from "@/lib/hooks/use-copy";

/** Au-delà, la coloration est coupée (réponses jusqu'à 1 Mo : rendu trop lourd). */
const HIGHLIGHT_LIMIT = 2000;
const TOKEN = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

function highlight(line: string, row: number): ReactNode[] {
    const out: ReactNode[] = [];
    let last = 0;
    for (const match of line.matchAll(TOKEN)) {
        const at = match.index ?? 0;
        if (at > last) out.push(line.slice(last, at));
        const [, string, colon, literal, number] = match;
        if (string !== undefined && colon) {
            out.push(<span key={`${row}-${at}`} className="text-sky-300">{string}</span>, colon);
        } else if (string !== undefined) {
            out.push(<span key={`${row}-${at}`} className="text-emerald-300">{string}</span>);
        } else if (literal !== undefined) {
            out.push(<span key={`${row}-${at}`} className="text-amber-300">{literal}</span>);
        } else if (number !== undefined) {
            out.push(<span key={`${row}-${at}`} className="text-violet-300">{number}</span>);
        }
        last = at + match[0].length;
    }
    if (last < line.length) out.push(line.slice(last));
    return out;
}

/** Corps de réponse : JSON coloré ligne par ligne (sans HTML injecté), ou texte brut. */
export function JsonViewer({ code, label, colored = true }: { code: string; label: string; colored?: boolean }) {
    const { copied, copy } = useCopy();
    const lines = code.split("\n");
    const highlighted = colored && lines.length <= HIGHLIGHT_LIMIT;
    return (
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/80 px-3.5 py-2">
                <span className="truncate font-mono text-[11px] text-slate-400">{label}</span>
                <button type="button" onClick={() => copy(code, "body")}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700">
                    {copied === "body" ? <Check className="size-3 text-emerald-400" aria-hidden="true" /> : <Copy className="size-3 text-slate-400" aria-hidden="true" />}
                    {copied === "body" ? "Copié" : "Copier"}
                </button>
            </div>
            <div className="max-h-[28rem] overflow-auto p-3.5 font-mono text-xs leading-relaxed">
                {highlighted ? (
                    <table className="w-full border-collapse">
                        <tbody>
                            {lines.map((line, row) => (
                                <tr key={row}>
                                    <td className="w-8 select-none pr-3 text-right align-top text-[11px] text-slate-600 tabular-nums">{row + 1}</td>
                                    <td className="whitespace-pre text-slate-400">{highlight(line, row)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <pre className="whitespace-pre-wrap break-all text-slate-200"><code>{code}</code></pre>
                )}
            </div>
        </div>
    );
}
