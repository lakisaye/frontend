"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/api/errors";

import { openDiscussion } from "../services/messaging-service";
import type { LinkedKind } from "../types";

/** Ouvre la discussion d'un projet, d'une mission ou d'une candidature. */
export function DiscussionButton({ kind, target, children, className = "" }: {
    kind: LinkedKind; target: string; children: string; className?: string;
}) {
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const open = async () => {
        setBusy(true);
        try {
            router.push(`/echanges?c=${(await openDiscussion(kind, target)).id}`);
        } catch (error) {
            toast.add({ title: "Discussion impossible", description: getErrorMessage(error), type: "error" });
            setBusy(false);
        }
    };
    return (
        <button type="button" onClick={() => void open()} disabled={busy}
            className={`inline-flex items-center justify-center gap-1.5 border border-slate-200 bg-white font-semibold whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-50 hover:text-blue-700 disabled:opacity-60 ${className}`}>
            <MessageCircle className="size-3.5" aria-hidden="true" /> {children}
        </button>
    );
}
