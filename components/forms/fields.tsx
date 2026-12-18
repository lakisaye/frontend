import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

import { OptionSelect } from "@/components/shared/OptionSelect";

/** Champs de formulaire partagés (profil, organisations…), même style que les paramètres du compte. */

const control =
    "w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 aria-invalid:border-red-400 disabled:bg-slate-50";

interface Base {
    id: string;
    label: string;
    error?: string;
    hint?: ReactNode;
}

function Wrapper({ id, label, error, hint, children }: Base & { children: ReactNode }) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium text-slate-800">{label}</label>
            {children}
            {error ? (
                <p id={`${id}-error`} className="text-xs text-red-600">{error}</p>
            ) : hint ? (
                <p className="text-xs text-slate-500">{hint}</p>
            ) : null}
        </div>
    );
}

export function Input({ id, label, error, hint, ...props }: Base & InputHTMLAttributes<HTMLInputElement>) {
    return (
        <Wrapper id={id} label={label} error={error} hint={hint}>
            <input id={id} aria-invalid={error ? true : undefined} className={`${control} h-10`} {...props} />
        </Wrapper>
    );
}

export function Textarea({ id, label, error, hint, ...props }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return (
        <Wrapper id={id} label={label} error={error} hint={hint}>
            <textarea id={id} aria-invalid={error ? true : undefined} className={`${control} min-h-28 py-2`} {...props} />
        </Wrapper>
    );
}

/** Liste déroulante de formulaire (OptionSelect / shadcn), options en `<option>` comme un `<select>`. */
export function Select({ id, label, error, hint, children, value, onValueChange, disabled, placeholder }: Base & {
    value: string;
    onValueChange: (value: string) => void;
    children: ReactNode;
    disabled?: boolean;
    placeholder?: string;
}) {
    return (
        <Wrapper id={id} label={label} error={error} hint={hint}>
            <OptionSelect id={id} value={value} onValueChange={onValueChange} disabled={disabled} placeholder={placeholder}
                aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined}
                className={`${control} h-10 w-full disabled:bg-slate-50`}>
                {children}
            </OptionSelect>
        </Wrapper>
    );
}

export function FormActions({ pending, onCancel, submitLabel = "Enregistrer", extra }: {
    pending: boolean;
    onCancel: () => void;
    submitLabel?: string;
    extra?: ReactNode;
}) {
    return (
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div>{extra}</div>
            <div className="flex gap-2">
                <button type="button" onClick={onCancel}
                    className="h-10 rounded-xl px-4 text-sm font-medium text-slate-600 hover:bg-slate-100">
                    Annuler
                </button>
                <button type="submit" disabled={pending}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                    {pending && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
                    {submitLabel}
                </button>
            </div>
        </div>
    );
}

export function ErrorBanner({ children }: { children: ReactNode }) {
    return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{children}</p>;
}

/** Applique les erreurs de champ DRF à un formulaire react-hook-form ; renvoie le message global. */
export function applyServerErrors(
    fields: Record<string, string>,
    known: readonly string[],
    setError: (name: never, error: { type: string; message: string }) => void,
    fallback: string,
): string | null {
    let mapped = false;
    for (const [name, message] of Object.entries(fields)) {
        if (known.includes(name)) {
            setError(name as never, { type: "server", message });
            mapped = true;
        }
    }
    const general = fields.detail ?? fields.non_field_errors;
    if (general) return general;
    return mapped ? null : fallback;
}
