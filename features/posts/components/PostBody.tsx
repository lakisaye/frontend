import Link from "next/link";
import type { JSONContent } from "@tiptap/core";
import type { Node } from "@tiptap/pm/model";

import { StaticRenderer } from "@/components/static-renderer";
import "@/components/static-renderer/style.css";
import { Mention } from "@/components/extensions/mention";
import { STARTER_KIT } from "@/components/templates/comment-box/utils";

const EXTENSIONS = [STARTER_KIT, Mention];

// Une mention mène au profil du membre (son identifiant est le pseudo).
const MentionLink = ({ node }: { node: Node }) => (
    <Link href={`/profile/${encodeURIComponent(String(node.attrs.id))}`} className="font-medium text-blue-700 hover:underline">
        @{String(node.attrs.label ?? node.attrs.id)}
    </Link>
);

/** Corps d'une publication : document de l'éditeur editorcn, ou texte brut pour les anciennes publications. */
export function PostBody({ content, contentJson, className }: { content: string; contentJson?: unknown; className: string }) {
    const doc = contentJson as JSONContent | undefined;
    if (doc?.type !== "doc" || !doc.content?.length) {
        return <p className={`${className} whitespace-pre-line`}>{content}</p>;
    }
    return (
        <StaticRenderer content={doc} extensions={EXTENSIONS} className={`${className} [&_code]:text-[0.85em]`}
            options={{ nodeMapping: { mention: MentionLink } }} />
    );
}
