"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Code2, HelpCircle, Image as ImageIcon, Link, Send, X } from "lucide-react";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OptionSelect } from "@/components/shared/OptionSelect";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { CODE_LANGUAGES, MAX_IMAGE_BYTES, MAX_IMAGES, COMPOSER_KINDS } from "../constants";
import { createPost } from "../services/posts-service";
import type { Post, PostKind } from "../types";
import { HashtagPicker } from "./HashtagPicker";
import type { LinkPreview } from "./LinkCard";
import { LinkField } from "./LinkField";
import { PostEditor, type PostEditorChange } from "./PostEditor";

const ACCEPT = ["image/jpeg", "image/png", "image/webp"];

interface Draft { file: File; preview: string }

/** Type fourni par un autre module (« Question », « Projet ») avec son propre formulaire ; sans `post`, le fil se relit. */
export interface ComposerExtraKind {
    id: string;
    label: string;
    render: (onPublished: (post?: Post) => void) => ReactNode;
}

/** Zone de rédaction (publication libre, extrait de code, types fournis), avec images. */
export function PostComposer({ me, onPublished, extraKinds = [] }: {
    me: { name: string; avatar?: string | null };
    onPublished: (post?: Post) => void;
    extraKinds?: ComposerExtraKind[];
}) {
    const [kind, setKind] = useState<PostKind>("classic");
    const [extra, setExtra] = useState<string | null>(null);
    const extraKind = extraKinds.find((k) => k.id === extra);
    const [draft, setDraft] = useState<PostEditorChange | null>(null);
    const [resetKey, setResetKey] = useState(0);
    const formRef = useRef<HTMLFormElement>(null);
    const onDraft = useCallback((change: PostEditorChange) => setDraft(change), []);
    const empty = !draft || draft.empty;
    const [hashtags, setHashtags] = useState<string[]>([]);
    const [link, setLink] = useState<LinkPreview | null>(null);
    const [linkOpen, setLinkOpen] = useState(false);
    const [code, setCode] = useState("");
    const [filename, setFilename] = useState("");
    const [language, setLanguage] = useState("Python");
    const [images, setImages] = useState<Draft[]>([]);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [published, setPublished] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);
    const config = COMPOSER_KINDS.find((k) => k.id === kind) ?? COMPOSER_KINDS[0];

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
        setDraft(null); setResetKey((k) => k + 1); setHashtags([]); setLink(null); setLinkOpen(false); setCode(""); setFilename(""); setImages([]); setKind("classic");
    };

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!draft || draft.empty) return setError("Écrivez quelque chose avant de publier.");
        if (draft.length > 5000) return setError("Le texte dépasse 5 000 caractères.");
        if (kind === "code" && !code.trim()) return setError("Ajoutez l'extrait de code.");
        setPending(true);
        setError(null);
        try {
            const post = await createPost({
                kind, content_json: draft.json, hashtags, link_url: link?.url, images: images.map((d) => d.file),
                ...(kind === "code" ? { code, code_filename: filename, code_language: language } : {}),
            });
            onPublished(post);
            reset();
            setPublished(true);
            setTimeout(() => setPublished(false), 2500);
        } catch (err) {
            const fields = getFieldErrors(err);
            setError(fields.content_json ?? fields.content ?? fields.code ?? fields.hashtags ?? fields.link_url ?? fields.images ?? getErrorMessage(err));
        } finally {
            setPending(false);
        }
    };

    const attachmentButton = (active: boolean, tone: string) =>
        `inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 transition-colors ${active ? `${tone} font-semibold` : "hover:bg-slate-100 hover:text-slate-900"}`;

    return (
        <section id="composer" aria-label="Créer une publication" className="surface p-5">
            {/* Type de publication */}
            <Tabs value={extraKind ? `extra:${extraKind.id}` : kind} className="mb-4 min-w-0"
                onValueChange={(v: string) => {
                    if (v.startsWith("extra:")) { setExtra(v.slice(6)); return; }
                    setExtra(null);
                    setKind(v as PostKind);
                }}>
                <TabsList variant="soft" aria-label="Type de publication" className="overflow-x-auto border-b border-slate-100 pb-3 text-xs">
                    {COMPOSER_KINDS.map((item) => (
                        <TabsTrigger key={item.id} value={item.id} className="rounded-md">{item.label}</TabsTrigger>
                    ))}
                    {extraKinds.map((item) => (
                        <TabsTrigger key={item.id} value={`extra:${item.id}`}
                            className="rounded-md data-active:bg-violet-50 data-active:text-violet-700">
                            {item.label}
                        </TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>

            {extraKind ? extraKind.render((post) => { setExtra(null); onPublished(post); }) : (
                <form ref={formRef} onSubmit={(e) => void submit(e)}>

                    <div className="flex items-start gap-3.5">
                        <div className="flex-1 space-y-2.5">
                            <PostEditor id="composer-input" label="Que construisez-vous aujourd'hui ?" placeholder={config.placeholder}
                                resetKey={resetKey} onChange={onDraft} onSubmit={() => formRef.current?.requestSubmit()} />
                            <HashtagPicker value={hashtags} onChange={setHashtags} />
                        </div>
                    </div>

                    {kind === "code" && (
                        <div className="mt-4 space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                            <span className="text-xs font-semibold text-slate-800">Extrait de code</span>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <input type="text" value={filename} onChange={(e) => setFilename(e.target.value)} maxLength={80}
                                    placeholder="Nom du fichier (ex : auth_guard.py)" aria-label="Nom du fichier"
                                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-800 focus:border-blue-600 focus:outline-none" />
                                <OptionSelect value={language} onValueChange={(v) => setLanguage(v)} aria-label="Langage"
                                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-600 focus:outline-none">
                                    {CODE_LANGUAGES.map((l) => <option key={l}>{l}</option>)}
                                </OptionSelect>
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

                    {(linkOpen || link) && (
                        <div className="mt-4">
                            <LinkField value={link} onChange={setLink} autoFocus onCancel={() => setLinkOpen(false)} inline={images.length > 0} />
                        </div>
                    )}

                    {error && <p role="alert" className="mt-3 text-xs text-red-600">{error}</p>}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 sm:gap-4">
                            <button type="button" aria-pressed={linkOpen || !!link}
                                onClick={() => { if (link) return; setLinkOpen((v) => !v); }}
                                className={attachmentButton(linkOpen || !!link, "bg-indigo-50 text-indigo-700")}>
                                <Link className="size-4 text-indigo-600" aria-hidden="true" /> Lien
                            </button>
                            <button type="button" disabled={images.length >= MAX_IMAGES} onClick={() => fileRef.current?.click()}
                                className={`${attachmentButton(images.length > 0, "bg-slate-200 text-slate-900")} disabled:opacity-50`}>
                                <ImageIcon className="size-4 text-slate-500" aria-hidden="true" /> Images{images.length > 0 ? ` (${images.length}/${MAX_IMAGES})` : ""}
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
                            <button type="submit" disabled={empty || pending}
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
