"use client";

import { Suspense, useEffect, useRef } from "react";
import type { JSONContent } from "@tiptap/core";
import { Placeholder } from "@tiptap/extension-placeholder";
import { useEditor } from "@tiptap/react";

import { RichTextEditor } from "@/components/editor";
import { MENTION, STARTER_KIT } from "@/components/templates/comment-box/utils";
import { Mention } from "@/components/extensions/mention";
import { listMembers } from "@/features/social/services/social-service";
import { cn } from "@/lib/utils";

/** Ce que l'éditeur des publications accepte (le serveur valide la même liste). */
export const POST_EXTENSIONS = [STARTER_KIT, Mention];

/** Mentions : recherche dans l'annuaire des membres (le pseudo sert d'identifiant). */
const MEMBER_MENTION = MENTION.configure({
    debounce: 200,
    heading: "Membres",
    items: async (query) => {
        if (!query.trim()) return [];
        try {
            const page = await listMembers({ search: query });
            return page.results.slice(0, 6).map((m) => ({
                id: m.username,
                label: m.display_name || m.username,
                avatar: m.avatar ?? undefined,
                description: `@${m.username}`,
            }));
        } catch {
            return [];
        }
    },
});

const LABELS = {
    boldControlLabel: "Gras",
    italicControlLabel: "Italique",
    strikeControlLabel: "Barré",
    codeControlLabel: "Code en ligne",
    bulletListControlLabel: "Liste à puces",
    orderedListControlLabel: "Liste numérotée",
};

/** Document Tiptap équivalent à un texte brut (publications antérieures à l'éditeur). */
export function textToDoc(text: string): JSONContent {
    return {
        type: "doc",
        content: text.split("\n").map((line) => line.trim()
            ? { type: "paragraph", content: [{ type: "text", text: line }] }
            : { type: "paragraph" }),
    };
}

/** Le document d'une publication, ou celui de son texte brut. */
export function postDocument(post: { content: string; content_json?: unknown }): JSONContent {
    const doc = post.content_json as JSONContent | undefined;
    return doc?.type === "doc" && doc.content?.length ? doc : textToDoc(post.content);
}

export interface PostEditorChange { json: JSONContent; empty: boolean; length: number }

interface PostEditorProps {
    id?: string;
    label: string;
    placeholder: string;
    initialContent?: JSONContent;
    /** Changer cette valeur vide l'éditeur (après publication). */
    resetKey?: number;
    onChange: (change: PostEditorChange) => void;
    onSubmit?: () => void;
    className?: string;
    /** Zone de saisie plus haute (fenêtre de modification). */
    tall?: boolean;
}

function PostEditorInner({ id, label, placeholder, initialContent, resetKey, onChange, onSubmit, className, tall = false }: PostEditorProps) {
    const handlers = useRef({ onChange, onSubmit });
    useEffect(() => { handlers.current = { onChange, onSubmit }; }, [onChange, onSubmit]);

    const editor = useEditor({
        content: initialContent ?? "",
        immediatelyRender: false,
        shouldRerenderOnTransaction: false,
        extensions: [STARTER_KIT, MEMBER_MENTION, Placeholder.configure({ placeholder })],
        editorProps: {
            attributes: { "aria-label": label, ...(id ? { id } : {}) },
            handleKeyDown: (_view, event) => {
                if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && handlers.current.onSubmit) {
                    handlers.current.onSubmit();
                    return true;
                }
                return false;
            },
        },
        onUpdate: ({ editor: e }) => handlers.current.onChange({ json: e.getJSON(), empty: e.isEmpty, length: e.getText().length }),
    });

    // Vide l'éditeur seulement quand resetKey change (pas à sa création ni au double rendu de dév).
    const lastReset = useRef(resetKey);
    useEffect(() => {
        if (!editor || lastReset.current === resetKey) return;
        lastReset.current = resetKey;
        editor.commands.clearContent(true);
    }, [resetKey, editor]);

    return (
        <RichTextEditor editor={editor} labels={LABELS} variant="compact"
            className={cn("rounded-lg! border border-slate-200 bg-slate-50/70 transition-colors focus-within:border-blue-600 focus-within:bg-white", className)}>
            <RichTextEditor.Content className={cn("[&_.ProseMirror]:px-3.5! [&_.ProseMirror]:py-2.5! [&_.ProseMirror]:text-sm [&_.ProseMirror]:text-slate-800",
                // Au-delà de la hauteur maximale, le texte défile dans l'éditeur au lieu de l'agrandir.
                "[&_.ProseMirror]:overflow-y-auto [&_.ProseMirror]:overscroll-contain",
                tall ? "[&_.ProseMirror]:min-h-40! [&_.ProseMirror]:max-h-[45vh]!" : "[&_.ProseMirror]:min-h-20! [&_.ProseMirror]:max-h-64!")} />
            <RichTextEditor.ControlsGroup className="px-1.5 pb-1.5">
                <RichTextEditor.Bold />
                <RichTextEditor.Italic />
                <RichTextEditor.Strikethrough />
                <RichTextEditor.Code />
                <RichTextEditor.BulletList />
                <RichTextEditor.OrderedList />
            </RichTextEditor.ControlsGroup>
        </RichTextEditor>
    );
}

/** Éditeur riche editorcn des publications : gras, italique, code, listes, liens collés, @mentions. */
export function PostEditor(props: PostEditorProps) {
    // useEditor lit Math.random() : une frontière Suspense évite le refus au prérendu (cacheComponents).
    return <Suspense fallback={null}><PostEditorInner {...props} /></Suspense>;
}
