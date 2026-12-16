import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, FileText, Info, ShieldCheck } from "lucide-react";

import { TwoWaySticky } from "@/components/shared/TwoWaySticky";

import logo from "@/public/logo.png";
import { cn } from "cn";

import { BRAND, LEGAL_DRAFT, LEGAL_UPDATED_LABEL, LEGAL_VERSION, type LegalDocumentData } from "../constants";

const DOCUMENTS = [
    { kind: "terms", href: "/terms", label: "Conditions d'utilisation", icon: FileText },
    { kind: "privacy", href: "/privacy", label: "Confidentialité", icon: ShieldCheck },
] as const;

/**
 * Mise en page de lecture des textes légaux (/terms, /privacy) :
 * en-tête léger, sommaire fixe à gauche, texte dans une carte ombrée.
 * Page publique et statique (composant serveur, aucun JavaScript nécessaire).
 */
export function LegalDocument({ document }: { document: LegalDocumentData }) {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
                <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                    <Link href="/" className="flex items-center gap-3" aria-label={`Accueil ${BRAND}`}>
                        <Image src={logo} alt={BRAND} className="h-7 w-auto" priority />
                        <span className="hidden border-l border-slate-200 pl-3 text-sm font-medium text-slate-500 sm:inline">
                            Centre juridique
                        </span>
                    </Link>
                    <nav aria-label="Textes légaux" className="flex items-center gap-1 rounded-full bg-slate-100 p-1">
                        {DOCUMENTS.map(({ kind, href, label, icon: Icon }) => (
                            <Link
                                key={kind}
                                href={href}
                                aria-current={document.kind === kind ? "page" : undefined}
                                className={cn(
                                    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm",
                                    document.kind === kind
                                        ? "bg-white text-slate-900 shadow-sm"
                                        : "text-slate-500 hover:text-slate-900",
                                )}
                            >
                                <Icon className="size-3.5" aria-hidden="true" />
                                {label}
                            </Link>
                        ))}
                    </nav>
                </div>
            </header>

            <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6">
                <Link href="/login" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900">
                    <ArrowLeft className="size-4" aria-hidden="true" /> Retour à {BRAND}
                </Link>

                <div className="mt-5 max-w-3xl">
                    <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{document.title}</h1>
                    <p className="mt-3 text-base leading-relaxed text-slate-600">{document.summary}</p>
                    <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
                        <span>Dernière mise à jour : <strong className="font-semibold text-slate-700">{LEGAL_UPDATED_LABEL}</strong></span>
                        <span>Version {LEGAL_VERSION}</span>
                    </p>
                </div>

                {LEGAL_DRAFT && (
                    <div role="note" className="mt-6 flex max-w-3xl gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
                        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        <p>
                            Version de travail, en attente de relecture juridique. Les passages{" "}
                            <mark className="rounded bg-amber-100 px-1 font-medium">surlignés</mark>{" "}
                            sont à compléter avant la mise en ligne publique.
                        </p>
                    </div>
                )}

                <div className="mt-10 grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">
                    {/* Sommaire collant dans les deux sens : il peut être plus haut que l'écran. */}
                    <aside>
                        <TwoWaySticky top={96} className="lg:sticky lg:top-24">
                            <nav aria-label="Sommaire" className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70">
                                <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Sommaire</p>
                                <ol className="space-y-0.5">
                                    {document.sections.map((section, index) => (
                                        <li key={section.id}>
                                            <a
                                                href={`#${section.id}`}
                                                className="flex gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                                            >
                                                <span className="w-5 shrink-0 tabular-nums text-slate-400">{index + 1}.</span>
                                                <span>{section.title}</span>
                                            </a>
                                        </li>
                                    ))}
                                </ol>
                            </nav>
                        </TwoWaySticky>
                    </aside>

                    <article className="rounded-2xl bg-white px-5 py-8 shadow-sm ring-1 ring-slate-200/70 sm:px-10 sm:py-10">
                        <div className="space-y-10">
                            {document.sections.map((section, index) => (
                                <section key={section.id} id={section.id} className="scroll-mt-24 space-y-4" aria-labelledby={`${section.id}-title`}>
                                    <h2 id={`${section.id}-title`} className="flex gap-3 text-xl font-semibold tracking-tight text-slate-900">
                                        <span className="tabular-nums text-blue-600">{index + 1}.</span>
                                        {section.title}
                                    </h2>
                                    {section.content}
                                </section>
                            ))}
                        </div>
                    </article>
                </div>
            </div>
        </div>
    );
}
