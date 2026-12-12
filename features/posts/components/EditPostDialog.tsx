"use client";

import { useState } from "react";

import { Modal } from "@/components/forms/Modal";
import { ErrorBanner, FormActions, Input, Select, Textarea } from "@/components/forms/fields";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { CODE_LANGUAGES, MAX_HASHTAGS, parseHashtags } from "../constants";
import { updatePost } from "../services/posts-service";
import type { Post } from "../types";

/** Modification du texte, des hashtags et du code (les images restent celles publiées). */
export function EditPostDialog({ post, onClose, onSaved }: { post: Post; onClose: () => void; onSaved: (post: Post) => void }) {
    const [content, setContent] = useState(post.content);
    const [hashtags, setHashtags] = useState(post.hashtags.map((t) => `#${t}`).join(" "));
    const [code, setCode] = useState(post.code ?? "");
    const [filename, setFilename] = useState(post.code_filename ?? "");
    const [language, setLanguage] = useState(post.code_language || "Python");
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pending, setPending] = useState(false);
    const isCode = post.kind === "code";

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        const tags = parseHashtags(hashtags);
        if (!content.trim()) return setErrors({ content: "Écrivez quelque chose." });
        if (tags.length > MAX_HASHTAGS) return setErrors({ hashtags: `${MAX_HASHTAGS} hashtags au maximum.` });
        if (isCode && !code.trim()) return setErrors({ code: "Ajoutez l'extrait de code." });
        setPending(true);
        setErrors({});
        try {
            onSaved(await updatePost(post.id, {
                content, hashtags: tags,
                ...(isCode ? { code, code_filename: filename, code_language: language } : {}),
            }));
            onClose();
        } catch (err) {
            const fields = getFieldErrors(err);
            setErrors(Object.keys(fields).length ? fields : { detail: getErrorMessage(err) });
            setPending(false);
        }
    };

    return (
        <Modal open onClose={onClose} title="Modifier la publication" size="lg">
            <form onSubmit={(e) => void submit(e)} className="space-y-4" noValidate>
                {errors.detail && <ErrorBanner>{errors.detail}</ErrorBanner>}
                <Textarea id="edit-content" label="Texte" rows={6} maxLength={5000} value={content}
                    error={errors.content} hint={`${content.length} / 5 000`} onChange={(e) => setContent(e.target.value)} />
                <Input id="edit-hashtags" label="Hashtags" placeholder="#django #api" value={hashtags}
                    error={errors.hashtags} hint={`${MAX_HASHTAGS} au maximum, séparés par des espaces.`}
                    onChange={(e) => setHashtags(e.target.value)} />
                {isCode && (
                    <>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input id="edit-filename" label="Fichier" value={filename} maxLength={80} onChange={(e) => setFilename(e.target.value)} />
                            <Select id="edit-language" label="Langage" value={language} onChange={(e) => setLanguage(e.target.value)}>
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
