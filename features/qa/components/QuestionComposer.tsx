"use client";

import { useState } from "react";
import { Code2 } from "lucide-react";

import { TechnologyPicker, type SelectedTechnology } from "@/features/technologies";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { QUESTION_KINDS } from "../constants";
import { createQuestion, updateQuestion } from "../services/qa-service";
import type { Question, QuestionInput, QuestionKind } from "../types";

const field = "w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none";

/** Formulaire « Poser une question » (création ou modification), affiché dans une fenêtre modale. */
export function QuestionComposer({ collective, question, initialBody = "", publish, onDone, onCancel }: {
    collective?: string;
    question?: Question;
    /** Détails déjà écrits ailleurs (message transformé en question). */
    initialBody?: string;
    /** Remplace l'envoi habituel ; `onDone` n'est alors pas appelé. */
    publish?: (data: QuestionInput) => Promise<void>;
    onDone?: (question: Question) => void;
    /** Absent : rien à fermer (zone de rédaction de l'accueil). */
    onCancel?: () => void;
}) {
    const [kind, setKind] = useState<QuestionKind>(question?.kind ?? "question");
    const [title, setTitle] = useState(question?.title ?? "");
    const [body, setBody] = useState(question?.body ?? initialBody);
    const [technologies, setTechnologies] = useState<SelectedTechnology[]>(question?.technologies ?? []);
    const [showCode, setShowCode] = useState(Boolean(question?.code));
    const [code, setCode] = useState(question?.code ?? "");
    const [filename, setFilename] = useState(question?.code_filename ?? "");
    const [language, setLanguage] = useState(question?.code_language ?? "");
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pending, setPending] = useState(false);

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setPending(true);
        setErrors({});
        const data = {
            kind, title: title.trim(), body: body.trim(), technologies: technologies.map((t) => t.id),
            code: showCode ? code : "", code_filename: showCode ? filename.trim() : "", code_language: showCode ? language.trim() : "",
        };
        try {
            if (publish) await publish(data);
            else onDone?.(question ? await updateQuestion(question.id, data) : await createQuestion({ ...data, collective }));
        } catch (err) {
            const fields = getFieldErrors(err);
            setErrors(Object.keys(fields).length ? fields : { detail: getErrorMessage(err) });
        } finally {
            setPending(false);
        }
    };

    return (
        <form onSubmit={(e) => void submit(e)} className="space-y-4">
            <fieldset>
                <legend className="text-xs font-semibold text-slate-700">Type de publication</legend>
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {(Object.keys(QUESTION_KINDS) as QuestionKind[]).map((k) => {
                        const meta = QUESTION_KINDS[k];
                        return (
                            <button key={k} type="button" onClick={() => setKind(k)} aria-pressed={kind === k}
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                                    kind === k ? "border-blue-600 bg-blue-50 text-blue-800" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                                <meta.icon className="size-3.5" aria-hidden="true" /> {meta.label}
                            </button>
                        );
                    })}
                </div>
            </fieldset>
            <div>
                <label htmlFor="qa-title" className="text-xs font-semibold text-slate-700">Titre</label>
                <input id="qa-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} required
                    placeholder="Ex : Problème de sérialisation imbriquée avec Django REST Framework…" className={`mt-1 ${field}`} />
                {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
            </div>
            <div>
                <label htmlFor="qa-body" className="text-xs font-semibold text-slate-700">Détails</label>
                <textarea id="qa-body" value={body} onChange={(e) => setBody(e.target.value)} rows={6} maxLength={10000} required
                    placeholder="Expliquez le comportement attendu, les erreurs reçues, ce que vous avez déjà essayé…" className={`mt-1 ${field}`} />
                {errors.body && <p className="mt-1 text-xs text-red-600">{errors.body}</p>}
            </div>
            <TechnologyPicker value={technologies} onChange={setTechnologies} max={5} label="Technologies (5 au plus)"
                placeholder="Django, PostgreSQL, Flutter…" />
            {errors.technologies && <p className="text-xs text-red-600">{errors.technologies}</p>}
            <div>
                <button type="button" onClick={() => setShowCode((s) => !s)} aria-pressed={showCode}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ${showCode ? "bg-slate-100 text-slate-900" : "text-slate-600 hover:bg-slate-100"}`}>
                    <Code2 className="size-3.5" aria-hidden="true" /> Ajouter un extrait de code
                </button>
                {showCode && (
                    <div className="mt-2 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <input value={filename} onChange={(e) => setFilename(e.target.value)} placeholder="Fichier (ex. serializers.py)" aria-label="Nom du fichier"
                                className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs focus:outline-none" />
                            <input value={language} onChange={(e) => setLanguage(e.target.value)} placeholder="Langage (ex. Python)" aria-label="Langage" maxLength={30}
                                className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:outline-none" />
                        </div>
                        <textarea value={code} onChange={(e) => setCode(e.target.value)} rows={6} placeholder="# Collez l'extrait de code ou la requête…" aria-label="Code"
                            className="w-full rounded-md border border-slate-200 bg-slate-950 px-2.5 py-2 font-mono text-xs text-slate-100 focus:outline-none" />
                    </div>
                )}
            </div>
            {errors.detail && <p role="alert" className="text-sm text-red-600">{errors.detail}</p>}
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                {onCancel && <button type="button" onClick={onCancel} className="rounded-lg px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100">Annuler</button>}
                <button type="submit" disabled={pending} className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                    {pending ? "Publication…" : question ? "Enregistrer" : "Publier la question"}
                </button>
            </div>
        </form>
    );
}
