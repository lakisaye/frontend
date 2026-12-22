import { splitLinks } from "../thread";

/** Texte d'un message : retours à la ligne gardés, adresses http(s) cliquables. */
export function MessageText({ text }: { text: string }) {
    return (
        <p className="mt-0.5 text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-slate-700">
            {splitLinks(text).map((part, i) => part.href
                ? <a key={i} href={part.href} target="_blank" rel="noopener noreferrer nofollow" className="text-blue-700 underline underline-offset-2 hover:text-blue-800">{part.text}</a>
                : part.text)}
        </p>
    );
}
