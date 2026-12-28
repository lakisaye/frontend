"use client";

import { useQueryClient } from "@tanstack/react-query";

import { qaKeys } from "../queries";
import { QuestionComposer } from "./QuestionComposer";

/** « Question » dans la zone de rédaction de l'accueil : une vraie question publique, qui arrive ensuite dans le fil. */
export function FeedQuestionComposer({ onPublished }: { onPublished: () => void }) {
    const queryClient = useQueryClient();
    return (
        <>
            <p className="mb-4 text-xs text-slate-500">Visible par tout le monde, dans le fil et dans les Questions &amp; Réponses.</p>
            <QuestionComposer onDone={() => {
                void queryClient.invalidateQueries({ queryKey: qaKeys.all });
                onPublished();
            }} />
        </>
    );
}
