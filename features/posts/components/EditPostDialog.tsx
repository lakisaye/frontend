"use client";

import { useCallback, useState } from "react";

import { Modal } from "@/components/forms/Modal";
import { ErrorBanner, FormActions, Input, Select, Textarea } from "@/components/forms/fields";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { CODE_LANGUAGES, MAX_HASHTAGS } from "../constants";
import { updatePost } from "../services/posts-service";
import type { Post } from "../types";
import { HashtagPicker } from "./HashtagPicker";
import { postLink } from "./LinkCard";
import { LinkField } from "./LinkField";
import { PostEditor, postDocument, type PostEditorChange } from "./PostEditor";

/** Modification du texte, des hashtags et du code (les images restent celles publiées). */
export function EditPostDialog({ post, onClose, onSaved }: { post: Post; onClose: () => void; onSaved: (post: Post) => void }) {
    const [initial] = useState(() => postDocument(post));
    const [draft, setDraft] = useState<PostEditorChange>({ json: initial, empty: !post.content.trim(), length: post.content.length });
    const onDraft = useCallback((change: PostEditorChange) => setDraft(change), []);
    const [hashtags, setHashtags] = useState<string[]>(post.hashtags);
    const [link, setLink] = useState(() => postLink(post));
    const [code, setCode] = useState(post.code ?? "");
    const [filename, setFilename] = useState(post.code_filename ?? "");
    const [language, setLanguage] = useState(post.code_language || "Python");
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pending, setPending] = useState(false);
    const isCode = post.kind === "code";

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (draft.empty) return setErrors({ content: "Écrivez quelque chose." });
        if (draft.length > 5000) return setErrors({ content: "Le texte dépasse 5 000 caractères." });
        if (isCode && !code.trim()) return setErrors({ code: "Ajoutez l'extrait de code." });
        setPending(true);
        setErrors({});
        try {
            onSaved(await updatePost(post.id, {
                content_json: draft.json, hashtags, link_url: link?.url ?? "",
                ...(isCode ? { code, code_filename: filename, code_language: language } : {}),
            }));
            onClose();
        } catch (err) {
            const fields = getFieldErrors(err);
            if (fields.content_json) fields.content = fields.content_json;
            if (fields.link_url) fields.link = fields.link_url;
            setErrors(Object.keys(fields).length ? fields : { detail: getErrorMessage(err) });
            setPending(false);
        }
    };

    return (
        <Modal open onClose={onClose} title="Modifier la publication" size="lg">
            <form onSubmit={(e) => void submit(e)} className="space-y-4" noValidate>
                {errors.detail && <ErrorBanner>{errors.detail}</ErrorBanner>}
                <div className="space-y-1.5">
                    <span id="edit-content-label" className="block text-sm font-medium text-slate-800">Texte</span>
                    <PostEditor id="edit-content" label="Texte" placeholder="Que voulez-vous partager ?" tall
                        initialContent={initial} onChange={onDraft} />
                    {errors.content
                        ? <p role="alert" className="text-xs text-red-600">{errors.content}</p>
                        : <p className="text-xs text-slate-500">{draft.length.toLocaleString("fr")} / 5 000</p>}
                </div>
                <div className="space-y-1.5">
                    <span className="block text-sm font-medium text-slate-800">Lien externe</span>
                    <LinkField value={link} onChange={setLink} inline={post.images.length > 0} />
                    {errors.link && <p role="alert" className="text-xs text-red-600">{errors.link}</p>}
                </div>
                <div className="space-y-1.5">
                    <span className="block text-sm font-medium text-slate-800">Hashtags</span>
                    <HashtagPicker label="Hashtags" value={hashtags} onChange={setHashtags} />
                    {errors.hashtags
                        ? <p role="alert" className="text-xs text-red-600">{errors.hashtags}</p>
                        : <p className="text-xs text-slate-500">{MAX_HASHTAGS} au maximum : choisissez-en un ou tapez-en un nouveau.</p>}
                </div>
                {isCode && (
                    <>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Input id="edit-filename" label="Fichier" value={filename} maxLength={80} onChange={(e) => setFilename(e.target.value)} />
                            <Select id="edit-language" label="Langage" value={language} onValueChange={(v) => setLanguage(v)}>
                                {CODE_LANGUAGES.map((l) => <option key={l}>{l}</option>)}
                            </Select>
                        </div>
                        <Textarea id="edit-code" label="Code" rows={8} maxLength={10000} value={code} error={errors.code}
                            className="font-mono" onChange={(e) => setCode(e.target.value)} />
                    </>
                )}
                <FormActions pending={pending} onCancel={onClose} />
            </form>
        </Modal>
    );
}
