"use client";

import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/**
 * Sélecteur de date de la plateforme (Popover de shadcn), à la précision des données :
 * - `mode="month"` : valeur « AAAA-MM » (expériences), grille des mois d'une année ;
 * - `mode="year"`  : valeur « AAAA » (formations), grille de douze années.
 * Une valeur vide signifie « non renseigné ».
 */
interface DatePickerProps {
    id: string;
    mode: "month" | "year";
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    invalid?: boolean;
    describedBy?: string;
    /** Bornes incluses, au même format que la valeur. */
    min?: string;
    max?: string;
    /** Libellé d'un bouton qui vide la valeur (ex. « En cours »). */
    clearLabel?: string;
    className?: string;
}

const MONTHS_SHORT = Array.from({ length: 12 }, (_, m) =>
    new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(new Date(2000, m, 1)));
const monthLong = (year: number, month: number) =>
    new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date(year, month, 1));

function parse(mode: DatePickerProps["mode"], value: string) {
    const m = mode === "month" ? /^(\d{4})-(\d{2})$/.exec(value) : /^(\d{4})$/.exec(value);
    if (!m) return null;
    return { year: Number(m[1]), month: mode === "month" ? Number(m[2]) - 1 : 0 };
}

const pad = (n: number) => String(n).padStart(2, "0");

export function DatePicker({
    id, mode, value, onChange, placeholder, disabled, invalid, describedBy, min, max, clearLabel, className,
}: DatePickerProps) {
    const [open, setOpen] = useState(false);
    const selected = parse(mode, value);
    const now = new Date();
    const [year, setYear] = useState(selected?.year ?? now.getFullYear());
    // Page de douze années contenant l'année affichée (mode « year »).
    const pageStart = year - (((year % 12) + 12) % 12);

    const outOfRange = (candidate: string) => (min !== undefined && candidate < min) || (max !== undefined && candidate > max);
    const label = selected
        ? mode === "month" ? monthLong(selected.year, selected.month) : String(selected.year)
        : null;

    const choose = (next: string) => {
        onChange(next);
        setOpen(false);
    };

    return (
        <Popover open={open} onOpenChange={(next) => {
            if (next) setYear(selected?.year ?? now.getFullYear());
            setOpen(next);
        }}>
            <PopoverTrigger
                id={id}
                disabled={disabled}
                aria-invalid={invalid || undefined}
                aria-describedby={describedBy}
                className={cn(
                    "flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 text-left text-sm outline-none transition-colors",
                    "hover:border-slate-300 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/20 data-popup-open:border-blue-500 data-popup-open:ring-2 data-popup-open:ring-blue-500/20",
                    "aria-invalid:border-red-400 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400",
                    className,
                )}
            >
                <span className={cn("truncate first-letter:uppercase", !label && "text-slate-400")}>{label ?? placeholder ?? "Choisir"}</span>
                <CalendarDays className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72">
                <div className="flex items-center justify-between">
                    <button type="button" onClick={() => setYear((y) => y - (mode === "month" ? 1 : 12))}
                        aria-label={mode === "month" ? "Année précédente" : "Années précédentes"}
                        className="flex size-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                        <ChevronLeft className="size-4" aria-hidden="true" />
                    </button>
                    <p className="font-display text-sm font-bold text-slate-900 tabular-nums" aria-live="polite">
                        {mode === "month" ? year : `${pageStart} – ${pageStart + 11}`}
                    </p>
                    <button type="button" onClick={() => setYear((y) => y + (mode === "month" ? 1 : 12))}
                        aria-label={mode === "month" ? "Année suivante" : "Années suivantes"}
                        className="flex size-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                        <ChevronRight className="size-4" aria-hidden="true" />
                    </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                    {Array.from({ length: 12 }, (_, i) => {
                        const cellYear = mode === "month" ? year : pageStart + i;
                        const candidate = mode === "month" ? `${year}-${pad(i + 1)}` : String(cellYear);
                        const isSelected = candidate === value;
                        const isCurrent = mode === "month"
                            ? year === now.getFullYear() && i === now.getMonth()
                            : cellYear === now.getFullYear();
                        return (
                            <button key={candidate} type="button" disabled={outOfRange(candidate)}
                                onClick={() => choose(candidate)} aria-pressed={isSelected}
                                aria-label={mode === "month" ? monthLong(year, i) : String(cellYear)}
                                className={cn(
                                    "h-9 rounded-md text-sm capitalize tabular-nums transition-colors",
                                    isSelected
                                        ? "bg-blue-700 font-semibold text-white hover:bg-blue-800"
                                        : "text-slate-700 hover:bg-slate-100",
                                    !isSelected && isCurrent && "font-semibold text-blue-700 ring-1 ring-blue-200 ring-inset",
                                    "disabled:pointer-events-none disabled:text-slate-300",
                                )}>
                                {mode === "month" ? MONTHS_SHORT[i].replace(".", "") : cellYear}
                            </button>
                        );
                    })}
                </div>

                {clearLabel && (
                    <button type="button" onClick={() => choose("")}
                        className={cn(
                            "h-9 rounded-md border text-sm font-medium transition-colors",
                            value === "" ? "border-blue-200 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600 hover:bg-slate-50",
                        )}>
                        {clearLabel}
                    </button>
                )}
            </PopoverContent>
        </Popover>
    );
}
