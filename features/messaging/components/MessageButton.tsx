"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";

import { toast } from "@/components/ui/toast";
import { useSession } from "@/features/auth/components/SessionProvider";
import { getErrorMessage } from "@/lib/api/errors";
import { LOGIN_ROUTE } from "@/lib/auth/redirect";

import { startConversation } from "../services/messaging-service";

/** « Message » sur le profil d'un membre : ouvre notre conversation privée. */
export function MessageButton({ username, className = "" }: { username: string; className?: string }) {
    const { status } = useSession();
    const router = useRouter();
    const pathname = usePathname();
    const [busy, setBusy] = useState(false);

    const open = async () => {
        if (status !== "authenticated") {
            router.push(`${LOGIN_ROUTE}?next=${encodeURIComponent(pathname)}`);
            return;
        }
        setBusy(true);
        try {
            router.push(`/echanges?c=${(await startConversation(username)).id}`);
        } catch (error) {
            toast.add({ title: "Conversation impossible", description: getErrorMessage(error), type: "error" });
            setBusy(false);
        }
    };

    return (
        <button type="button" onClick={() => void open()} disabled={busy}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold whitespace-nowrap text-slate-700 transition-[color,background-color,transform] hover:bg-slate-50 hover:text-blue-700 active:scale-95 disabled:opacity-60 ${className}`}>
            <MessageCircle className="size-3.5" aria-hidden="true" /> Message
        </button>
    );
}
