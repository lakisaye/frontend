import type { InputHTMLAttributes, ReactNode } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

/** Petits éléments de formulaire partagés par les écrans du compte. */

export function TextField({
    id,
    label,
    error,
    hint,
    ...props
}: InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; error?: string; hint?: ReactNode }) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium text-slate-800">{label}</label>
            <input
                id={id}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none read-only:bg-slate-50 read-only:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 aria-invalid:border-red-400"
                {...props}
            />
            {error ? (
                <p id={`${id}-error`} className="text-xs text-red-600">{error}</p>
            ) : hint ? (
                <p className="text-xs text-slate-500">{hint}</p>
            ) : null}
        </div>
    );
}

export function FormMessage({ type, children }: { type: "error" | "success"; children: ReactNode }) {
    const isError = type === "error";
    return (
        <div
            role={isError ? "alert" : "status"}
            className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-sm ${isError
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
                }`}
        >
            {isError ? <AlertCircle className="mt-0.5 size-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 size-4 shrink-0" />}
            <span>{children}</span>
        </div>
    );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
    return (
        <button
            type="submit"
            disabled={pending}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
        >
            {pending && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
            {children}
        </button>
    );
}
