"use client";

import type { ReactNode } from "react";
import {
    closestCenter,
    DndContext,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

interface SortableListProps<T extends { id: string }> {
    items: T[];
    /** Glisser-déposer actif (propriétaire du profil uniquement). */
    enabled: boolean;
    onReorder: (items: T[]) => void;
    renderItem: (item: T, handle: ReactNode) => ReactNode;
    className?: string;
}

/** Liste réordonnable à la souris ou au clavier (Espace, flèches, Espace). */
export function SortableList<T extends { id: string }>({ items, enabled, onReorder, renderItem, className }: SortableListProps<T>) {
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );

    if (!enabled) {
        return <ul className={className}>{items.map((item) => <li key={item.id}>{renderItem(item, null)}</li>)}</ul>;
    }

    const handleDragEnd = ({ active, over }: DragEndEvent) => {
        if (!over || active.id === over.id) return;
        const from = items.findIndex((item) => item.id === active.id);
        const to = items.findIndex((item) => item.id === over.id);
        onReorder(arrayMove(items, from, to));
    };

    return (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={items.map((item) => item.id)} strategy={verticalListSortingStrategy}>
                <ul className={className}>
                    {items.map((item) => <SortableRow key={item.id} item={item} renderItem={renderItem} />)}
                </ul>
            </SortableContext>
        </DndContext>
    );
}

function SortableRow<T extends { id: string }>({ item, renderItem }: { item: T; renderItem: (item: T, handle: ReactNode) => ReactNode }) {
    const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
    const handle = (
        <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners}
            aria-label="Déplacer"
            className="cursor-grab touch-none rounded-md p-1 text-slate-300 hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing">
            <GripVertical className="size-4" />
        </button>
    );
    return (
        <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}
            className={isDragging ? "relative z-10 rounded-xl bg-white opacity-90 shadow-lg" : undefined}>
            {renderItem(item, handle)}
        </li>
    );
}
