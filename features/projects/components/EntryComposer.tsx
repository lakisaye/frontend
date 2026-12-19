"use client";

import { useState } from "react";
import { Code2, Send } from "lucide-react";

import { Hint } from "@/components/shared/Hint";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { Post } from "@/features/posts";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { ENTRY_KIND_IDS, ENTRY_KINDS, entryFields } from "../constants";
import { addEntry } from "../services/projects-service";
import type { EntryKind } from "../types";

const input = "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none";

/**
 * Publier une entrée dans le journal d'un projet (évolution, problème, lien de test,
 * décision, appel à testeurs). L'entrée devient une publication « Projet » du fil.
 */
export function EntryComposer({ slug, onPublished, initialKind = "evolution", bare = false }: {
    slug: string;
    onPublished: (post: Post) => void;
    initialKind?: EntryKind;
    /** Sans cadre ni titre (intégré au compositeur du fil). */
    bare?: boolean;
}) {
    const [kind, setKind] = useState<EntryKind>(initialKind);
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [version, setVersion] = useState("");
    const [testUrl, setTestUrl] = useState("");
    const [showCode, setShowCode] = useState(false);
    const [code, setCode] = useState("");
    const [filename, setFilename] = useState("");
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pending, setPending] = useState(false);
    const fields = entryFields(kind);

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setPending(true);
        setErrors({});
        try {
            const post = await addEntry(slug, {
                kind, title: title.trim(), content: content.trim(),
                version_tag: fields.version ? version.trim() : "", test_url: fields.url ? testUrl.trim() : "",
                ...(showCode && code.trim() ? { code, code_filename: filename.trim() } : {}),
            });
            setTitle(""); setContent(""); setVersion(""); setTestUrl(""); setCode(""); setFilename(""); setShowCode(false);
            onPublished(post);
        } catch (err) {
            const fieldErrors = getFieldErrors(err);
            setErrors(Object.keys(fieldErrors).length ? fieldErrors : { detail: getErrorMessage(err) });
        } finally {
            setPending(false);
        }
    };

    const firstError = errors.title ?? errors.content ?? errors.test_url ?? errors.version_tag ?? errors.code ?? errors.detail;

    return (
        <Collapsible open={showCode} onOpenChange={setShowCode}
            render={<form onSubmit={(e) => void submit(e)} aria-label="Publier une mise à jour du projet"
                className={bare ? "space-y-3.5" : "space-y-3.5 surface p-5"} />}>
            {!bare && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-sm font-semibold text-slate-900">Publier une mise à jour sur ce projet</h2>
                    <span className="text-[11px] text-slate-500">Visible dans le journal et dans le fil</span>
                </div>
            )}

            <div role="radiogroup" aria-label="Type d'entrée" className="flex items-center gap-1 overflow-x-auto border-b border-slate-100 pb-3 text-xs font-medium">
                {ENTRY_KIND_IDS.map((id) => {
                    const meta = ENTRY_KINDS[id];
                    return (
                        <Hint key={id} label={meta.hint}>
                            <button type="button" role="radio" aria-checked={kind === id} onClick={() => setKind(id)}
                                className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 whitespace-nowrap transition-colors ${kind === id ? "bg-blue-50 font-semibold text-blue-700" : "text-slate-600 hover:bg-slate-100"}`}>
                                <meta.Icon className={`size-3.5 ${meta.color}`} aria-hidden="true" /> {meta.label}
                            </button>
                        </Hint>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input type="text" required minLength={5} maxLength={150} value={title} onChange={(e) => setTitle(e.target.value)}
                    placeholder={`Titre (${ENTRY_KINDS[kind].label.toLowerCase()})…`} aria-label="Titre de l'entrée"
                    className={`${input} text-sm ${fields.version || fields.url ? "sm:col-span-2" : "sm:col-span-3"}`} />
                {fields.version && (
                    <input type="text" maxLength={30} value={version} onChange={(e) => setVersion(e.target.value)}
                        placeholder="Version (ex : v1.5.0)" aria-label="Version" className={`${input} font-mono`} />
                )}
                {fields.url && (
                    <input type="url" value={testUrl} onChange={(e) => setTestUrl(e.target.value)}
                        placeholder="URL de test / sandbox…" aria-label="URL de test" className={input} />
                )}
            </div>

            <textarea rows={3} required maxLength={5000} value={content} onChange={(e) => setContent(e.target.value)}
                placeholder="Décrivez l'évolution, le problème rencontré, les identifiants de test ou mentionnez un développeur (@…)…"
                aria-label="Description de l'entrée" className={`${input} w-full p-3 text-sm`} />

            <CollapsibleContent>
                <div className="space-y-2">
                    <input type="text" maxLength={80} value={filename} onChange={(e) => setFilename(e.target.value)}
                        placeholder="Fichier ou source (ex : sync.log)" aria-label="Nom du fichier" className={`${input} w-full font-mono`} />
                    <textarea rows={4} maxLength={10000} value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false}
                        placeholder="Collez une trace d'erreur, un patch ou un extrait de code…" aria-label="Code ou log"
                        className="w-full rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none" />
                </div>
            </CollapsibleContent>

            {firstError && <p role="alert" className="text-xs text-red-600">{firstError}</p>}

            <div className="flex items-center justify-between pt-1">
                <CollapsibleTrigger className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900">
                    <Code2 className="size-4 text-blue-700" aria-hidden="true" />
                    {showCode ? "Retirer le code / log" : "Joindre un extrait de code ou log"}
                </CollapsibleTrigger>
                <button type="submit" disabled={pending || !title.trim() || !content.trim()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500">
                    <Send className="size-3.5" aria-hidden="true" /> Publier sur le projet
                </button>
            </div>
        </Collapsible>
    );
}
