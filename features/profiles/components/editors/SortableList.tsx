"use client";

import { lazy, Suspense, type ReactNode } from "react";

import type { SortableListProps } from "./SortableListDnd";

// dnd-kit n'est téléchargé que par le propriétaire du profil (glisser-déposer actif).
const SortableListDnd = lazy(() => import("./SortableListDnd").then((m) => ({ default: m.SortableListDnd }))) as <T extends { id: string }>(
    props: SortableListProps<T>,
) => ReactNode;

function StaticList<T extends { id: string }>({ items, renderItem, className }: SortableListProps<T>) {
    return <ul className={className}>{items.map((item) => <li key={item.id}>{renderItem(item, null)}</li>)}</ul>;
}

/** Liste réordonnable à la souris ou au clavier (Espace, flèches, Espace). */
export function SortableList<T extends { id: string }>(props: SortableListProps<T>) {
    if (!props.enabled) return <StaticList {...props} />;
    return (
        <Suspense fallback={<StaticList {...props} />}>
            <SortableListDnd {...props} />
        </Suspense>
    );
}
