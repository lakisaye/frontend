"use client";

import { Terminal } from "lucide-react";

import {
    CodeBlock,
    CodeBlockActions,
    CodeBlockContent,
    CodeBlockCopyButton,
    CodeBlockHeader,
    CodeBlockLine,
    CodeBlockTitle,
} from "@/components/ui/code-block";
import { useHighlightedCode } from "@/hooks/use-highlighted-code";
import { cn } from "@/lib/utils";

/** Au-delà, la coloration est coupée : un extrait énorme se lit mieux brut qu'il ne se colore lentement. */
const HIGHLIGHT_LIMIT = 30_000;

/** Langage du bloc : celui saisi par l'auteur, sinon l'extension du fichier (`views.py` → `py`). */
export function codeLanguage(language?: string | null, filename?: string | null): string {
    if (language?.trim()) return language.trim();
    const ext = filename?.trim().match(/\.([a-z0-9+#]+)$/i)?.[1];
    return ext ?? "";
}

interface CodeSnippetProps {
    code: string;
    /** Langage saisi par l'auteur (« Python », « ts »…) ; facultatif. */
    language?: string | null;
    /** Nom de fichier affiché dans l'en-tête ; sert aussi à deviner le langage. */
    filename?: string | null;
    /** Titre quand il n'y a pas de fichier (« extrait », « Requête cURL »…). */
    title?: string;
    /** Aperçu dans une liste : hauteur bornée, pas de défilement ni de copie. */
    preview?: boolean;
    /** Numéros de ligne ; par défaut au-delà de 3 lignes (hors aperçu). */
    lineNumbers?: boolean;
    className?: string;
    /** Classes du contenu, ex. `max-h-96` pour borner la hauteur. */
    contentClassName?: string;
}

/**
 * Bloc de code de la plateforme, sur le `code-block` de shadcn :
 * coloration Shiki chargée à la demande, copie, numéros de ligne,
 * habillage sombre slate-950 de la charte.
 */
export function CodeSnippet({
    code,
    language,
    filename,
    title = "extrait",
    preview = false,
    lineNumbers,
    className,
    contentClassName,
}: CodeSnippetProps) {
    const lang = codeLanguage(language, filename);
    const lines = useHighlightedCode(code, code.length > HIGHLIGHT_LIMIT ? "" : lang);
    const numbered = lineNumbers ?? (!preview && lines.length > 3);
    const heading = filename?.trim() || title;
    // Le langage n'est répété à droite que s'il apporte une information.
    const languageLabel = language?.trim() && language.trim() !== heading ? language.trim() : null;

    return (
        <CodeBlock variant="slate" className={cn("text-xs", className)}>
            <CodeBlockHeader className="border-b border-slate-800 px-3.5 py-1.5 text-slate-400">
                <CodeBlockTitle className="inline-flex items-center gap-1.5 font-mono text-[11px] font-normal text-slate-300">
                    <Terminal className="size-3 text-orange-400" aria-hidden="true" />
                    {heading}
                </CodeBlockTitle>
                <div className="ms-auto flex items-center gap-2">
                    {languageLabel && <span className="font-mono text-[11px] text-slate-500">{languageLabel}</span>}
                    {!preview && (
                        <CodeBlockActions className="m-0">
                            <CodeBlockCopyButton
                                value={code}
                                showLabel
                                size="xs"
                                className="h-6 gap-1 px-1.5 text-[11px] font-normal text-slate-300 hover:bg-slate-800 hover:text-white dark:hover:bg-slate-800 [&_svg:not([class*='size-'])]:size-3 data-copied:text-emerald-400"
                            />
                        </CodeBlockActions>
                    )}
                </div>
            </CodeBlockHeader>
            <CodeBlockContent
                lineNumbers={numbered}
                tabIndex={preview ? -1 : 0}
                aria-label={preview ? undefined : `Code : ${heading}`}
                className={cn(
                    "px-3.5 py-3 text-slate-100 group-has-data-[slot=code-block-header]/code-block:pt-3",
                    preview && "max-h-40 overflow-hidden",
                    contentClassName,
                )}
            >
                {lines.map((line, index) => (
                    <CodeBlockLine key={index} className="-mx-3.5 px-3.5 before:text-slate-600">
                        {line}
                    </CodeBlockLine>
                ))}
            </CodeBlockContent>
        </CodeBlock>
    );
}
