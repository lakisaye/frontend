"use client";

import { useId, type ComponentType, type ReactNode } from "react";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

/** Champs et cartes de choix partagés par les étapes de l'onboarding. */

const INPUT_CLASS =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 focus:outline-none";

export function TextField({ label, optional, value, onChange, placeholder, type = "text", maxLength, icon: Icon }: {
    label: string;
    optional?: boolean;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    type?: "text" | "url";
    maxLength?: number;
    icon?: ComponentType<{ className?: string }>;
}) {
    const id = useId();
    return (
        <div>
            <FieldLabel htmlFor={id} label={label} optional={optional} />
            <div className="relative mt-1.5">
                {Icon && <Icon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />}
                <input
                    id={id}
                    type={type}
                    value={value}
                    maxLength={maxLength}
                    onChange={(event) => onChange(event.target.value)}
                    placeholder={placeholder}
                    className={cn(INPUT_CLASS, Icon && "pl-9")}
                />
            </div>
        </div>
    );
}

export function TextAreaField({ label, optional, value, onChange, placeholder, maxLength = 500 }: {
    label: string;
    optional?: boolean;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    maxLength?: number;
}) {
    const id = useId();
    return (
        <div>
            <div className="flex items-baseline justify-between">
                <FieldLabel htmlFor={id} label={label} optional={optional} />
                <span className="text-xs text-slate-400 tabular-nums">{value.length}/{maxLength}</span>
            </div>
            <textarea
                id={id}
                rows={4}
                value={value}
                maxLength={maxLength}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                className={cn(INPUT_CLASS, "mt-1.5 resize-none leading-relaxed")}
            />
        </div>
    );
}

export function FieldLabel({ htmlFor, label, optional }: { htmlFor?: string; label: string; optional?: boolean }) {
    return (
        <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-800">
            {label}
            {optional && <span className="ml-1 font-normal text-slate-400">(facultatif)</span>}
        </label>
    );
}

/** Groupe de choix avec titre : `legend` accessible. */
export function ChoiceGroup({ legend, hint, children, className }: {
    legend: string;
    hint?: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <fieldset>
            <legend className="text-sm font-medium text-slate-800">{legend}</legend>
            {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
            <div className={cn("mt-2.5", className)}>{children}</div>
        </fieldset>
    );
}

/** Carte de choix (radio ou case à cocher) : titre, aide facultative, icône facultative. */
export function OptionCard({ selected, onSelect, label, hint, icon: Icon, multiple = false }: {
    selected: boolean;
    onSelect: () => void;
    label: string;
    hint?: string;
    icon?: ComponentType<{ className?: string }>;
    multiple?: boolean;
}) {
    return (
        <button
            type="button"
            role={multiple ? "checkbox" : "radio"}
            aria-checked={selected}
            onClick={onSelect}
            className={cn(
                "group flex w-full items-start gap-3 rounded-xl border bg-white p-3.5 text-left transition-[border-color,box-shadow,background-color] duration-150",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700",
                selected
                    ? "border-blue-700 bg-blue-50/50 ring-3 ring-blue-700/10"
                    : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/60",
            )}
        >
            {Icon && (
                <span className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                    selected ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-600 group-hover:bg-slate-200/70",
                )}>
                    <Icon className="size-4.5" />
                </span>
            )}
            <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-slate-900">{label}</span>
                {hint && <span className="mt-0.5 block text-xs leading-snug text-slate-500">{hint}</span>}
            </span>
            <SelectionMark selected={selected} multiple={multiple} />
        </button>
    );
}

/** Pastille compacte (choix rapides : taille, échéance…). */
export function Pill({ selected, onSelect, label, multiple = false }: {
    selected: boolean;
    onSelect: () => void;
    label: string;
    multiple?: boolean;
}) {
    return (
        <button
            type="button"
            role={multiple ? "checkbox" : "radio"}
            aria-checked={selected}
            onClick={onSelect}
            className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700",
                selected
                    ? "border-blue-700 bg-blue-700 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
            )}
        >
            {selected && multiple && <Check className="size-3.5" />}
            {label}
        </button>
    );
}

function SelectionMark({ selected, multiple }: { selected: boolean; multiple: boolean }) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                "mt-0.5 flex size-4.5 shrink-0 items-center justify-center border transition-colors",
                multiple ? "rounded-md" : "rounded-full",
                selected ? "border-blue-700 bg-blue-700 text-white" : "border-slate-300 bg-white",
            )}
        >
            {selected && (multiple ? <Check className="size-3" strokeWidth={3} /> : <span className="size-1.5 rounded-full bg-white" />)}
        </span>
    );
}

export function toggleValue(list: string[], value: string): string[] {
    return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}
