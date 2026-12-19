"use client";

import { useId, useLayoutEffect, useRef, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { createPortal } from "react-dom";

import { DatePicker } from "@/components/shared/DatePicker";
import { OptionSelect } from "@/components/shared/OptionSelect";
import { Input as UiInput } from "@/components/ui/input";
import { Textarea as UiTextarea } from "@/components/ui/textarea";

import { cn } from "@/lib/utils";

import { useDrawerFooter } from "./drawer-footer";

/**
 * Champs de formulaire partagés (profil, organisations…), sur les `Input` et `Textarea`
 * de shadcn, habillés comme les paramètres du compte.
 */

const control =
    "w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/20 aria-invalid:border-red-400 aria-invalid:ring-0 aria-invalid:focus-visible:ring-2 aria-invalid:focus-visible:ring-red-500/20 disabled:bg-slate-50 disabled:opacity-100";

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

export function Input({ id, label, error, hint, className, ...props }: Base & InputHTMLAttributes<HTMLInputElement>) {
    return (
        <Wrapper id={id} label={label} error={error} hint={hint}>
            <UiInput id={id} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined}
                className={cn(control, "h-10 py-0", className)} {...props} />
        </Wrapper>
    );
}

export function Textarea({ id, label, error, hint, className, ...props }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return (
        <Wrapper id={id} label={label} error={error} hint={hint}>
            <UiTextarea id={id} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined}
                className={cn(control, "min-h-28 py-2.5 leading-relaxed", className)} {...props} />
        </Wrapper>
    );
}

/** Champ de date (mois « AAAA-MM » ou année « AAAA ») sur le sélecteur de date de la plateforme. */
export function DateField({ id, label, error, hint, mode, value, onChange, placeholder, disabled, min, max, clearLabel }: Base & {
    mode: "month" | "year";
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    min?: string;
    max?: string;
    clearLabel?: string;
}) {
    return (
        <Wrapper id={id} label={label} error={error} hint={hint}>
            <DatePicker id={id} mode={mode} value={value} onChange={onChange} placeholder={placeholder} disabled={disabled}
                min={min} max={max} clearLabel={clearLabel}
                invalid={Boolean(error)} describedBy={error ? `${id}-error` : undefined} />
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

/**
 * Barre d'actions d'un formulaire. Dans un tiroir d'édition (`Drawer`), elle s'affiche
 * dans le pied de page du tiroir : le bouton d'envoi reste rattaché au formulaire par
 * son attribut `form`.
 */
export function FormActions({ pending, onCancel, submitLabel = "Enregistrer", extra }: {
    pending: boolean;
    onCancel: () => void;
    submitLabel?: string;
    extra?: ReactNode;
}) {
    const footer = useDrawerFooter();
    const anchor = useRef<HTMLSpanElement>(null);
    const fallbackId = useId();
    const [formId, setFormId] = useState<string>();

    useLayoutEffect(() => {
        if (!footer) return;
        const form = anchor.current?.closest("form");
        if (!form) return;
        if (!form.id) form.id = `form-${fallbackId.replace(/:/g, "")}`;
        setFormId(form.id);
    }, [footer, fallbackId]);

    const actions = (inDrawer: boolean) => (
        <div data-slot="form-actions"
            className={inDrawer ? "flex w-full items-center justify-between gap-3" : "flex items-center justify-between gap-3 border-t border-slate-100 pt-4"}>
            <div>{extra}</div>
            <div className="flex gap-2">
                <button type="button" onClick={onCancel}
                    className="h-10 rounded-lg px-4 text-sm font-medium text-slate-600 hover:bg-slate-100">
                    Annuler
                </button>
                <button type="submit" form={inDrawer ? formId : undefined} disabled={pending || (inDrawer && !formId)}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                    {pending && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
                    {submitLabel}
                </button>
            </div>
        </div>
    );

    if (!footer) return actions(false);
    return (
        <>
            <span ref={anchor} hidden />
            {createPortal(actions(true), footer)}
        </>
    );
}

export function ErrorBanner({ children }: { children: ReactNode }) {
    return <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{children}</p>;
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
