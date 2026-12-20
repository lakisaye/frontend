"use client";

import { useEffect, useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import {
    Combobox,
    ComboboxChip,
    ComboboxChips,
    ComboboxChipsInput,
    ComboboxContent,
    ComboboxItem,
    ComboboxList,
    ComboboxValue,
    useComboboxAnchor,
} from "@/components/ui/combobox";
import { cn } from "@/lib/utils";

import { MAX_HASHTAGS } from "../constants";
import { searchHashtags } from "../services/posts-service";

// Même règle que le serveur (apps/posts/services.py → HASHTAG_RE).
const VALID = /^[a-z0-9][a-z0-9_.+-]{0,39}$/;
const normalize = (raw: string) => raw.trim().replace(/^#+/, "").toLowerCase();

interface Option { name: string; isNew?: boolean }

/**
 * Hashtags d'une publication sur le Combobox shadcn (Base UI) : suggestions des hashtags
 * existants (les plus utilisés d'abord, dès que la saisie commence) et création libre d'un nouveau. Entrée, espace ou
 * virgule valident la saisie ; Retour arrière retire la dernière puce.
 */
export function HashtagPicker({ value, onChange, label = "Hashtags de la publication", className }: {
    value: string[];
    onChange: (tags: string[]) => void;
    label?: string;
    className?: string;
}) {
    const id = useId();
    const anchor = useComboboxAnchor();
    const [query, setQuery] = useState("");
    const [open, setOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState("");

    const typed = normalize(query);
    useEffect(() => {
        const timer = setTimeout(() => setSearch(typed), 200);
        return () => clearTimeout(timer);
    }, [typed]);

    const suggestions = useQuery({
        queryKey: ["posts", "hashtags", search],
        queryFn: ({ signal }) => searchHashtags(search, signal),
        enabled: open && search.length > 0,
        staleTime: 60_000,
    });

    const full = value.length >= MAX_HASHTAGS;
    const options: Option[] = (suggestions.data ?? [])
        .filter((h) => !value.includes(h.name))
        .map((h) => ({ name: h.name }));
    if (typed && VALID.test(typed) && !value.includes(typed) && !options.some((o) => o.name === typed)) {
        options.push({ name: typed, isNew: true });
    }

    const add = (raw: string) => {
        const tag = normalize(raw);
        if (!tag || value.includes(tag)) return true;
        if (!VALID.test(tag)) { setError(`« ${raw.trim()} » : lettres, chiffres, . _ + - uniquement.`); return false; }
        if (full) { setError(`${MAX_HASHTAGS} hashtags au maximum.`); return false; }
        onChange([...value, tag]);
        return true;
    };

    return (
        <div className={cn("space-y-1", className)}>
            <Combobox
                multiple
                items={options}
                filter={null}
                value={value.map((name) => ({ name }))}
                onValueChange={(next: Option[]) => {
                    setError(null);
                    const tags = next.map((o) => o.name);
                    if (tags.length > MAX_HASHTAGS) return setError(`${MAX_HASHTAGS} hashtags au maximum.`);
                    onChange(tags);
                    setQuery("");
                }}
                inputValue={query}
                onInputValueChange={(text: string) => {
                    setError(null);
                    // Espace, virgule ou collage « #a #b » : chaque morceau complet devient une puce.
                    const parts = text.split(/[\s,]+/);
                    if (parts.length > 1) {
                        const rest = parts.pop() ?? "";
                        if (parts.every((p) => !p || add(p))) setQuery(rest);
                        else setQuery(text.trim());
                        return;
                    }
                    setQuery(text);
                }}
                // La liste ne s'ouvre qu'une fois la saisie commencée.
                open={open && typed.length > 0 && options.length > 0}
                onOpenChange={setOpen}
                isItemEqualToValue={(item: Option, selected: Option) => item.name === selected.name}
                itemToStringLabel={(o: Option) => `#${o.name}`}
                autoHighlight
            >
                <ComboboxChips ref={anchor} className="min-h-8 rounded-lg border-slate-200 py-1 text-xs">
                    <ComboboxValue>
                        {(selected: Option[]) => selected.map((o) => (
                            <ComboboxChip key={o.name} removeLabel={`Retirer #${o.name}`}>#{o.name}</ComboboxChip>
                        ))}
                    </ComboboxValue>
                    <ComboboxChipsInput
                        id={id}
                        aria-label={label}
                        aria-invalid={error ? true : undefined}
                        disabled={full}
                        className="text-xs"
                        placeholder={full ? `${MAX_HASHTAGS} hashtags au maximum` : value.length === 0 ? "Hashtags (ex : #django #openapi #buildinpublic)" : "Ajouter…"}
                        onBlur={() => { if (typed && add(typed)) setQuery(""); }}
                    />
                </ComboboxChips>
                <ComboboxContent anchor={anchor}>
                    <ComboboxList aria-label="Suggestions de hashtags">
                        {(o: Option) => (
                            <ComboboxItem key={o.name} value={o}>
                                {o.isNew ? (
                                    <>
                                        <Plus className="size-3.5 text-blue-700" aria-hidden="true" />
                                        <span className="min-w-0 flex-1 truncate">Ajouter <strong>#{o.name}</strong></span>
                                        <span className="text-xs font-normal text-slate-400">nouveau</span>
                                    </>
                                ) : (
                                    <span className="min-w-0 flex-1 truncate">#{o.name}</span>
                                )}
                            </ComboboxItem>
                        )}
                    </ComboboxList>
                </ComboboxContent>
            </Combobox>
            {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
        </div>
    );
}
