import { Fragment } from "react";
import Link from "next/link";

import { splitLinks, splitMentions } from "../thread";

/** Texte d'un message : retours à la ligne gardés, adresses http(s) et membres mentionnés cliquables. */
export function MessageText({ text, mentions = [] }: { text: string; mentions?: readonly string[] }) {
    return (
        <p className="mt-0.5 text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-slate-700">
            {splitLinks(text).map((part, i) => part.href
                ? <a key={i} href={part.href} target="_blank" rel="noopener noreferrer nofollow" className="text-blue-700 underline underline-offset-2 hover:text-blue-800">{part.text}</a>
                : <Fragment key={i}>{splitMentions(part.text, mentions).map((piece, j) => piece.username
                    ? <Link key={j} href={`/profile/${piece.username}`} className="rounded bg-blue-50 px-0.5 font-semibold text-blue-700 hover:bg-blue-100">{piece.text}</Link>
                    : piece.text)}</Fragment>)}
        </p>
    );
}
