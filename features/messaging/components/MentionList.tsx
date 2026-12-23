import { ProfileAvatar } from "@/features/profiles";

import type { Correspondent } from "../types";

export const mentionOption = (index: number) => `mention-${index}`;

/** Membres proposés après « @ », au-dessus de la zone de rédaction. */
export function MentionList({ id, people, active, onChoose }: {
    id: string; people: Correspondent[]; active: number; onChoose: (person: Correspondent) => void;
}) {
    return (
        <ul id={id} role="listbox" aria-label="Membres à mentionner"
            className="absolute bottom-full left-0 z-30 mb-2 max-h-64 w-72 max-w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
            {people.map((person, i) => (
                // onMouseDown : le champ garde le curseur.
                <li key={person.id} id={mentionOption(i)} role="option" aria-selected={i === active} onMouseDown={(e) => { e.preventDefault(); onChoose(person); }}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 ${i === active ? "bg-blue-50" : "hover:bg-slate-100"}`}>
                    <ProfileAvatar name={person.display_name} src={person.avatar} size="sm" />
                    <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-slate-900">{person.display_name}</span>
                        <span className="block truncate text-[11px] text-slate-500">@{person.username}</span>
                    </span>
                </li>
            ))}
        </ul>
    );
}
