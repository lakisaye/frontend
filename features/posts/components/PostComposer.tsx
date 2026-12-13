"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Code2, HelpCircle, Image as ImageIcon, Send, X } from "lucide-react";

import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { CODE_LANGUAGES, MAX_HASHTAGS, MAX_IMAGE_BYTES, MAX_IMAGES, POST_KINDS, parseHashtags } from "../constants";
import { createPost } from "../services/posts-service";
import type { Post, PostKind } from "../types";

const ACCEPT = ["image/jpeg", "image/png", "image/webp"];

interface Draft { file: File; preview: string }

/** Type de publication fourni par un autre module (ex. « Projet ») avec son propre formulaire. */
export interface ComposerExtraKind {
    id: string;
    label: string;
    render: (onPublished: (post: Post) => void) => ReactNode;
}

/** Zone de rédaction (publication libre, extrait de code, question), avec images. */
export function PostComposer({ me, onPublished, extraKinds = [] }: {
    me: { name: string; avatar?: string | null };
    onPublished: (post: Post) => void;
    extraKinds?: ComposerExtraKind[];
}) {
    const [kind, setKind] = useState<PostKind>("classic");
    const [extra, setExtra] = useState<string | null>(null);
    const extraKind = extraKinds.find((k) => k.id === extra);
    const [content, setContent] = useState("");
    const [hashtags, setHashtags] = useState("");
    const [code, setCode] = useState("");
    const [filename, setFilename] = useState("");
    const [language, setLanguage] = useState("Python");
    const [images, setImages] = useState<Draft[]>([]);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [published, setPublished] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);
    const config = POST_KINDS.find((k) => k.id === kind) ?? POST_KINDS[0];

    // Aperçus locaux (blob:) : libérés au retrait d'une image, après publication et en quittant la page.
    const imagesRef = useRef<Draft[]>([]);
    useEffect(() => { imagesRef.current = images; }, [images]);
    useEffect(() => () => imagesRef.current.forEach((d) => URL.revokeObjectURL(d.preview)), []);

    const addFiles = (files: FileList | null) => {
        if (!files) return;
        setError(null);
        const accepted: Draft[] = [];
        for (const file of Array.from(files)) {
            if (!ACCEPT.includes(file.type)) { setError("Images JPG, PNG ou WebP uniquement."); continue; }
            if (file.size > MAX_IMAGE_BYTES) { setError(`« ${file.name} » dépasse 5 Mo.`); continue; }
            accepted.push({ file, preview: URL.createObjectURL(file) });
        }
        setImages((previous) => {
            const next = [...previous, ...accepted];
            if (next.length > MAX_IMAGES) setError(`${MAX_IMAGES} images au maximum.`);
            next.slice(MAX_IMAGES).forEach((d) => URL.revokeObjectURL(d.preview));
            return next.slice(0, MAX_IMAGES);
        });
        if (fileRef.current) fileRef.current.value = "";
    };

    const reset = () => {
        images.forEach((d) => URL.revokeObjectURL(d.preview));
        setContent(""); setHashtags(""); setCode(""); setFilename(""); setImages([]); setKind("classic");
    };

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        const tags = parseHashtags(hashtags);
        if (tags.length > MAX_HASHTAGS) return setError(`${MAX_HASHTAGS} hashtags au maximum.`);
        if (kind === "code" && !code.trim()) return setError("Ajoutez l'extrait de code.");
        setPending(true);
        setError(null);
        try {
            const post = await createPost({
                kind, content, hashtags: tags, images: images.map((d) => d.file),
                ...(kind === "code" ? { code, code_filename: filename, code_language: language } : {}),
            });
            onPublished(post);
            reset();
            setPublished(true);
            setTimeout(() => setPublished(false), 2500);
        } catch (err) {
            const fields = getFieldErrors(err);
            setError(fields.content ?? fields.code ?? fields.hashtags ?? fields.images ?? getErrorMessage(err));
        } finally {
            setPending(false);
        }
    };

    const attachmentButton = (active: boolean, tone: string) =>
        `inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 transition-colors ${active ? `${tone} font-semibold` : "hover:bg-slate-100 hover:text-slate-900"}`;

    return (
        <section id="composer" aria-label="Créer une publication" className="rounded-xl border border-slate-200 bg-white p-5">
            {/* Type de publication */}
                <div role="tablist" aria-label="Type de publication"
                    className="mb-4 flex items-center gap-1 overflow-x-auto border-b border-slate-100 pb-3 text-xs font-medium">
                    {POST_KINDS.map((item) => {
                        const active = !extraKind && kind === item.id;
                        return (
                            <button key={item.id} type="button" role="tab" aria-selected={active} onClick={() => { setExtra(null); setKind(item.id); }}
                                className={`shrink-0 rounded-md px-3 py-1.5 whitespace-nowrap transition-colors ${active ? "bg-blue-50 font-semibold text-blue-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
                                {item.label}
                            </button>
                        );
                    })}
                    {extraKinds.map((item) => (
                        <button key={item.id} type="button" role="tab" aria-selected={extra === item.id} onClick={() => setExtra(item.id)}
                            className={`shrink-0 rounded-md px-3 py-1.5 whitespace-nowrap transition-colors ${extra === item.id ? "bg-violet-50 font-semibold text-violet-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
                            {item.label}
                        </button>
                    ))}
                </div>

            {extraKind ? extraKind.render((post) => { setExtra(null); onPublished(post); }) : (
            <form onSubmit={(e) => void submit(e)}>

                <div className="flex items-start gap-3.5">
                    <ProfileAvatar name={me.name} src={me.avatar} size="md" />
                    <div className="flex-1 space-y-2.5">
                        <label htmlFor="composer-input" className="sr-only">Que construisez-vous aujourd&apos;hui ?</label>
                        <textarea id="composer-input" rows={3} maxLength={5000} value={content} onChange={(e) => setContent(e.target.value)}
                            placeholder={config.placeholder}
                            className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none" />
                        <input type="text" value={hashtags} onChange={(e) => setHashtags(e.target.value)}
                            placeholder="Hashtags (ex : #django #openapi #buildinpublic)" aria-label="Hashtags de la publication"
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none" />
                    </div>
                </div>

                {kind === "code" && (
                    <div className="mt-4 space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                        <span className="text-xs font-semibold text-slate-800">Extrait de code</span>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <input type="text" value={filename} onChange={(e) => setFilename(e.target.value)} maxLength={80}
                                placeholder="Nom du fichier (ex : auth_guard.py)" aria-label="Nom du fichier"
                                className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-800 focus:border-blue-600 focus:outline-none" />
                            <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Langage"
                                className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-600 focus:outline-none">
                                {CODE_LANGUAGES.map((l) => <option key={l}>{l}</option>)}
                            </select>
                        </div>
                        <textarea rows={5} value={code} onChange={(e) => setCode(e.target.value)} maxLength={10000}
                            placeholder="Collez votre extrait de code ici…" aria-label="Code" spellCheck={false}
                            className="w-full rounded-md border border-slate-200 bg-slate-950 p-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-blue-600 focus:outline-none" />
                    </div>
                )}

                {images.length > 0 && (
                    <ul className="mt-4 grid grid-cols-4 gap-2" aria-label="Images jointes">
                        {images.map((draft, i) => (
                            <li key={draft.preview} className="relative">
                                {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob) */}
                                <img src={draft.preview} alt={`Image ${i + 1}`} className="aspect-square w-full rounded-lg border border-slate-200 object-cover" />
                                <button type="button" aria-label={`Retirer l'image ${i + 1}`}
                                    onClick={() => {
                                        URL.revokeObjectURL(draft.preview);
                                        setImages((previous) => previous.filter((_, j) => j !== i));
                                    }}
                                    className="absolute top-1 right-1 rounded-full bg-slate-900/70 p-1 text-white hover:bg-slate-900">
                                    <X className="size-3" />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                {error && <p role="alert" className="mt-3 text-xs text-red-600">{error}</p>}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 sm:gap-4">
                        <button type="button" onClick={() => setKind(kind === "code" ? "classic" : "code")} className={attachmentButton(kind === "code", "bg-blue-50 text-blue-700")}>
                            <Code2 className="size-4 text-blue-700" aria-hidden="true" /> Code
                        </button>
                        <button type="button" disabled={images.length >= MAX_IMAGES} onClick={() => fileRef.current?.click()}
                            className={`${attachmentButton(images.length > 0, "bg-slate-200 text-slate-900")} disabled:opacity-50`}>
                            <ImageIcon className="size-4 text-slate-500" aria-hidden="true" /> Image{images.length > 0 ? ` (${images.length}/${MAX_IMAGES})` : ""}
                        </button>
                        <button type="button" onClick={() => setKind(kind === "question" ? "classic" : "question")} className={attachmentButton(kind === "question", "bg-indigo-50 text-indigo-700")}>
                            <HelpCircle className="size-4 text-indigo-600" aria-hidden="true" /> Question
                        </button>
                        <input ref={fileRef} type="file" accept={ACCEPT.join(",")} multiple className="sr-only" tabIndex={-1}
                            aria-label="Ajouter des images" onChange={(e) => addFiles(e.target.files)} />
                    </div>
                    <div className="flex items-center gap-2">
                        {published && (
                            <span role="status" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                                <Check className="size-3.5" aria-hidden="true" /> Publié
                            </span>
                        )}
                        <button type="submit" disabled={!content.trim() || pending}
                            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500">
                            {pending ? <span className="size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Send className="size-3.5" aria-hidden="true" />}
                            Publier
                        </button>
                    </div>
                </div>
            </form>
            )}
        </section>
    );
}
