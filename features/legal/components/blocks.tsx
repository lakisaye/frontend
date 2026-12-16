import Link from "next/link";

import { LEGAL_DRAFT } from "../constants";

/** Paragraphe d'un texte légal. */
export function P({ children }: { children: React.ReactNode }) {
    return <p className="text-[15px] leading-7 text-slate-700">{children}</p>;
}

/** Liste à puces. */
export function List({ items }: { items: React.ReactNode[] }) {
    return (
        <ul className="space-y-2 pl-1">
            {items.map((item, index) => (
                <li key={index} className="flex gap-3 text-[15px] leading-7 text-slate-700">
                    <span className="mt-[11px] size-1.5 shrink-0 rounded-full bg-blue-500" aria-hidden="true" />
                    <span>{item}</span>
                </li>
            ))}
        </ul>
    );
}

/** Sous-titre à l'intérieur d'une section. */
export function H3({ children }: { children: React.ReactNode }) {
    return <h3 className="pt-2 text-[15px] font-semibold text-slate-900">{children}</h3>;
}

/** Tableau simple (ex. durées de conservation). */
export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
    return (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="bg-slate-50 text-slate-900">
                    <tr>
                        {head.map((cell) => (
                            <th key={cell} scope="col" className="px-4 py-3 font-semibold">{cell}</th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                    {rows.map((row, index) => (
                        <tr key={index}>
                            {row.map((cell, cellIndex) => (
                                <td key={cellIndex} className="px-4 py-3 align-top leading-6">{cell}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

/**
 * Information à compléter avant publication (raison sociale, adresse…).
 * Surlignée tant que les textes sont à l'état de modèle.
 */
export function ToFill({ children }: { children: React.ReactNode }) {
    if (!LEGAL_DRAFT) return <>{children}</>;
    return (
        <mark className="rounded bg-amber-100 px-1 py-0.5 font-medium text-amber-900" title="À compléter avant publication">
            {children}
        </mark>
    );
}

/** Lien interne vers l'autre texte légal ou une page de la plateforme. */
export function A({ href, children }: { href: string; children: React.ReactNode }) {
    return (
        <Link href={href} className="font-medium text-blue-600 underline-offset-2 hover:underline">
            {children}
        </Link>
    );
}
