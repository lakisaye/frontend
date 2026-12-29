"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, ImagePlus, Trash2, UserPlus, X } from "lucide-react";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { OptionSelect } from "@/components/shared/OptionSelect";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { ENVIRONMENTS, MAX_SCREENSHOT_BYTES } from "../constants";
import {
    addScreenshot, addTestLink, deleteScreenshot, deleteTestLink, joinTesters, leaveTesters,
} from "../services/projects-service";
import type { Project, TestEnvironment } from "../types";

const input = "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none";
const card = "surface p-5";

function firstError(err: unknown): string {
    const fields = getFieldErrors(err);
    return Object.values(fields)[0] ?? getErrorMessage(err);
}

/** Onglet « Liens de test » : environnements publiés par l'équipe. */
export function TestLinksTab({ project, onChanged }: { project: Project; onChanged: () => void }) {
    const [copied, setCopied] = useState<string | null>(null);
    const [labelValue, setLabel] = useState("");
    const [environment, setEnvironment] = useState<TestEnvironment>("staging");
    const [url, setUrl] = useState("");
    const [notes, setNotes] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [pending, setPending] = useState(false);

    const copy = (id: string, value: string) => {
        void navigator.clipboard?.writeText(value).catch(() => {});
        setCopied(id);
        setTimeout(() => setCopied(null), 2000);
    };

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setPending(true);
        setError(null);
        try {
            await addTestLink(project.slug, { label: labelValue.trim(), environment, url: url.trim(), notes: notes.trim() });
            setLabel(""); setUrl(""); setNotes("");
            onChanged();
        } catch (err) {
            setError(firstError(err));
        } finally {
            setPending(false);
        }
    };

    const remove = async (id: string) => {
        try {
            await deleteTestLink(id);
            onChanged();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    return (
        <div className="space-y-5">
            <section className={card} aria-label="Environnements et liens de test">
                <h2 className="font-display text-base font-semibold text-slate-900">Environnements &amp; Liens de test</h2>
                <p className="mt-1 text-xs text-slate-500">Accès staging, bac à sable, paquets ou démonstrations publiés pour tester ce projet.</p>
                {project.test_links.length === 0 ? (
                    <p className="mt-4 text-xs text-slate-500">Aucun lien de test ajouté pour le moment.</p>
                ) : (
                    <ul className="mt-4 divide-y divide-slate-100">
                        {project.test_links.map((link) => (
                            <li key={link.id} className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                                <div className="min-w-0">
                                    <p className="text-[11px] font-semibold text-blue-700">{link.environment_label}</p>
                                    <h3 className="font-display text-sm font-semibold text-slate-900">{link.label}</h3>
                                    {link.notes && <p className="mt-0.5 text-xs text-slate-600">{link.notes}</p>}
                                    <p className="mt-1 truncate font-mono text-[11px] text-slate-400">{link.url}</p>
                                </div>
                                <div className="flex shrink-0 items-center gap-2">
                                    <button type="button" onClick={() => copy(link.id, link.url)}
                                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                                        {copied === link.id ? <><Check className="size-3.5 text-emerald-600" aria-hidden="true" /> Copié</> : <><Copy className="size-3.5" aria-hidden="true" /> Copier</>}
                                    </button>
                                    <a href={link.url} target="_blank" rel="noreferrer noopener"
                                        className="inline-flex items-center gap-1 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800">
                                        Tester <ExternalLink className="size-3.5" aria-hidden="true" />
                                    </a>
                                    {project.can_edit && (
                                        <ConfirmButton onConfirm={() => void remove(link.id)} confirmLabel="Retirer ?"
                                            className="rounded-md p-1.5 text-xs text-slate-400 hover:bg-slate-100 hover:text-red-600">
                                            <Trash2 className="size-3.5" aria-label={`Retirer ${link.label}`} />
                                        </ConfirmButton>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {project.can_edit && (
                <form onSubmit={(e) => void submit(e)} aria-label="Ajouter un lien de test" className={`${card} space-y-3`}>
                    <h3 className="font-display text-sm font-semibold text-slate-900">Ajouter un lien de test au projet</h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input type="text" required maxLength={120} value={labelValue} onChange={(e) => setLabel(e.target.value)}
                            placeholder="Libellé (ex : Build Preview PR #42)" aria-label="Libellé du lien" className={input} />
                        <OptionSelect value={environment} onValueChange={(v) => setEnvironment(v as TestEnvironment)} aria-label="Environnement" className={input}>
                            {ENVIRONMENTS.map((env) => <option key={env.id} value={env.id}>{env.label}</option>)}
                        </OptionSelect>
                    </div>
                    <input type="url" required value={url} onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://staging.mon-projet.dev" aria-label="Adresse du lien" className={`${input} w-full`} />
                    <input type="text" maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)}
                        placeholder="Instructions ou identifiants de test (ex : compte démo, scénario à vérifier)…" aria-label="Instructions" className={`${input} w-full`} />
                    {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
                    <div className="flex justify-end">
                        <button type="submit" disabled={pending} className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                            Ajouter l&apos;environnement de test
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}

/** Onglet « Aperçus » : captures d'écran du projet (images réelles, ré-encodées par le serveur). */
export function ScreenshotsTab({ project, onChanged }: { project: Project; onChanged: () => void }) {
    const [file, setFile] = useState<File | null>(null);
    const [title, setTitle] = useState("");
    const [caption, setCaption] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [pending, setPending] = useState(false);
    const [zoom, setZoom] = useState<string | null>(null);
    const fileRef = useRef<HTMLInputElement>(null);

    const pick = (picked: File | undefined) => {
        setError(null);
        if (!picked) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(picked.type)) return setError("Images JPG, PNG ou WebP uniquement.");
        if (picked.size > MAX_SCREENSHOT_BYTES) return setError("L'image dépasse 5 Mo.");
        setFile(picked);
    };

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!file) return setError("Choisissez une image.");
        setPending(true);
        setError(null);
        try {
            await addScreenshot(project.slug, { image: file, title: title.trim(), caption: caption.trim() });
            setFile(null); setTitle(""); setCaption("");
            if (fileRef.current) fileRef.current.value = "";
            onChanged();
        } catch (err) {
            setError(firstError(err));
        } finally {
            setPending(false);
        }
    };

    const remove = async (id: string) => {
        try {
            await deleteScreenshot(id);
            onChanged();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const zoomed = project.screenshots.find((s) => s.id === zoom);

    return (
        <div className="space-y-5">
            {project.screenshots.length === 0 ? (
                <div className={`${card} text-center`}>
                    <p className="font-display text-sm font-semibold text-slate-900">Aucun aperçu pour l&apos;instant</p>
                    <p className="mt-1 text-xs text-slate-500">Les captures d&apos;écran aident les testeurs à savoir quoi regarder.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {project.screenshots.map((shot) => (
                        <article key={shot.id} aria-label={shot.title} className="overflow-hidden surface">
                            <button type="button" onClick={() => setZoom(shot.id)} className="block w-full" aria-label={`Agrandir ${shot.title}`}>
                                {/* eslint-disable-next-line @next/next/no-img-element -- image servie par l'API (media) */}
                                <img src={shot.image ?? undefined} alt={shot.title} width={shot.width} height={shot.height}
                                    className="aspect-video w-full bg-slate-100 object-cover" />
                            </button>
                            <div className="flex items-start justify-between gap-2 p-4">
                                <div className="min-w-0">
                                    <h3 className="font-display text-sm font-semibold text-slate-900">{shot.title}</h3>
                                    {shot.caption && <p className="mt-1 text-xs text-slate-600">{shot.caption}</p>}
                                </div>
                                {project.can_edit && (
                                    <ConfirmButton onConfirm={() => void remove(shot.id)} confirmLabel="Retirer ?"
                                        className="shrink-0 rounded-md p-1.5 text-xs text-slate-400 hover:bg-slate-100 hover:text-red-600">
                                        <Trash2 className="size-3.5" aria-label={`Retirer ${shot.title}`} />
                                    </ConfirmButton>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            )}

            <Dialog open={zoomed !== undefined} onOpenChange={(open) => { if (!open) setZoom(null); }}>
                <DialogContent showCloseButton={false} overlayClassName="bg-slate-950/80"
                    className="w-auto max-w-[calc(100%-3rem)] bg-transparent p-0 shadow-none ring-0 sm:max-w-[calc(100%-3rem)]">
                    <DialogTitle className="sr-only">{zoomed?.title}</DialogTitle>
                    {/* eslint-disable-next-line @next/next/no-img-element -- image servie par l'API (media) */}
                    <img src={zoomed?.image ?? undefined} alt={zoomed?.title ?? ""} className="max-h-[85vh] max-w-full rounded-lg" />
                    <DialogClose aria-label="Fermer"
                        className="absolute top-2 right-2 rounded-full bg-slate-950/60 p-2 text-white hover:bg-slate-950/80">
                        <X className="size-5" aria-hidden="true" />
                    </DialogClose>
                </DialogContent>
            </Dialog>

            {project.can_edit && (
                <form onSubmit={(e) => void submit(e)} aria-label="Ajouter un aperçu" className={`${card} space-y-3`}>
                    <h3 className="font-display text-sm font-semibold text-slate-900">Ajouter un aperçu d&apos;écran</h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input type="text" required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)}
                            placeholder="Titre de la capture (ex : Écran de paiement)" aria-label="Titre de la capture" className={input} />
                        <button type="button" onClick={() => fileRef.current?.click()}
                            className={`${input} inline-flex items-center justify-center gap-1.5 font-medium ${file ? "border-blue-300 text-blue-700" : "text-slate-600"}`}>
                            <ImagePlus className="size-4" aria-hidden="true" />
                            <span className="truncate">{file ? file.name : "Choisir une image (JPG, PNG, WebP)"}</span>
                        </button>
                        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1}
                            aria-label="Image de la capture" onChange={(e) => pick(e.target.files?.[0])} />
                    </div>
                    <input type="text" maxLength={300} value={caption} onChange={(e) => setCaption(e.target.value)}
                        placeholder="Légende explicative…" aria-label="Légende" className={`${input} w-full`} />
                    {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
                    <div className="flex justify-end">
                        <button type="submit" disabled={pending} className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                            {pending ? "Envoi…" : "Ajouter l'aperçu"}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}

/** Onglet « Testeurs & Retours » : membres inscrits pour tester le projet. */
export function TestersTab({ project, onChanged, requireLogin }: {
    project: Project;
    onChanged: () => void;
    requireLogin: () => boolean;
}) {
    const [focus, setFocus] = useState("");
    const [environment, setEnvironment] = useState<TestEnvironment>("staging");
    const [error, setError] = useState<string | null>(null);
    const [pending, setPending] = useState(false);

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (requireLogin()) return;
        setPending(true);
        setError(null);
        try {
            await joinTesters(project.slug, { focus: focus.trim(), environment });
            setFocus("");
            onChanged();
        } catch (err) {
            setError(firstError(err));
        } finally {
            setPending(false);
        }
    };

    const remove = async (id: string) => {
        try {
            await leaveTesters(id);
            onChanged();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    return (
        <div className="space-y-5">
            <section className={card} aria-label="Testeurs et contributeurs">
                <h2 className="font-display text-base font-semibold text-slate-900">Testeurs &amp; Contributeurs actifs</h2>
                {project.testers.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-500">Aucun testeur inscrit pour le moment. Soyez le premier à tester ce projet !</p>
                ) : (
                    <ul className="mt-4 divide-y divide-slate-100">
                        {project.testers.map((tester) => (
                            <li key={tester.id} className="flex items-center justify-between gap-3 py-3 text-xs first:pt-0 last:pb-0">
                                <Link href={`/profile/${tester.user.username}`} className="flex min-w-0 items-center gap-3">
                                    <ProfileAvatar name={tester.user.display_name} src={tester.user.avatar} size="sm" />
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold text-slate-900">
                                            {tester.user.display_name} <span className="font-normal text-slate-400">@{tester.user.username}</span>
                                        </p>
                                        <p className="truncate text-slate-600">{tester.focus || "Tests généraux"}</p>
                                    </div>
                                </Link>
                                <div className="flex shrink-0 items-center gap-2">
                                    <span className="font-mono text-[11px] text-blue-700">{tester.environment_label}</span>
                                    {tester.can_remove && (
                                        <ConfirmButton onConfirm={() => void remove(tester.id)} confirmLabel="Retirer ?"
                                            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600">
                                            <X className="size-3.5" aria-label={`Retirer ${tester.user.display_name} des testeurs`} />
                                        </ConfirmButton>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {!project.is_archived && <form onSubmit={(e) => void submit(e)} aria-label="Participer aux tests" className={`${card} space-y-3`}>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                    {project.is_tester ? "Mettre à jour ma participation" : "Participer aux tests du projet"}
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input type="text" maxLength={120} value={focus} onChange={(e) => setFocus(e.target.value)}
                        placeholder="Ce que vous testez (ex : Parcours mobile, Charge API)…" aria-label="Ce que vous testez" className={input} />
                    <OptionSelect value={environment} onValueChange={(v) => setEnvironment(v as TestEnvironment)} aria-label="Environnement de test" className={input}>
                        {ENVIRONMENTS.map((env) => <option key={env.id} value={env.id}>{env.label}</option>)}
                    </OptionSelect>
                </div>
                {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
                <div className="flex justify-end">
                    <button type="submit" disabled={pending}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                        <UserPlus className="size-3.5" aria-hidden="true" />
                        {project.is_tester ? "Mettre à jour" : "Rejoindre la liste des testeurs"}
                    </button>
                </div>
            </form>}
        </div>
    );
}
