"use client";

import { useEffect, useState } from "react";

import { Modal } from "@/components/forms/Modal";
import { getErrorMessage } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { listFollowers, listFollowing } from "../services/social-service";
import type { Member } from "../types";
import { MemberRow } from "./MemberRow";

export type FollowListKind = "followers" | "following";

/** Liste des abonnés ou des abonnements d'un membre (publique). */
export function FollowListDialog({ username, kind, onClose, onFollowChange }: {
    username: string;
    kind: FollowListKind | null;
    onClose: () => void;
    onFollowChange?: () => void;
}) {
    const [items, setItems] = useState<Member[]>([]);
    const [count, setCount] = useState(0);
    const [page, setPage] = useState(1);
    const [loadedKey, setLoadedKey] = useState("");
    const [error, setError] = useState<string | null>(null);
    const key = `${kind}:${page}`;

    useEffect(() => {
        if (!kind) return;
        const controller = new AbortController();
        const load = kind === "followers" ? listFollowers : listFollowing;
        load(username, page, controller.signal)
            .then((data) => {
                setItems((previous) => (page === 1 ? data.results : [...previous, ...data.results]));
                setCount(data.count);
                setError(null);
                setLoadedKey(`${kind}:${page}`);
            })
            .catch((err: unknown) => {
                if (isAbortError(err)) return;
                setError(getErrorMessage(err));
                setLoadedKey(`${kind}:${page}`);
            });
        return () => controller.abort();
    }, [username, kind, page]);

    const loading = loadedKey !== key;
    const title = kind === "followers" ? "Abonnés" : "Abonnements";
    return (
        <Modal open={kind !== null} title={title} description={`@${username}`} onClose={onClose}>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            {loading && page === 1 ? (
                <div className="h-32 animate-pulse rounded-lg bg-slate-100" />
            ) : items.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                    {kind === "followers" ? "Personne ne suit ce membre pour le moment." : "Ce membre ne suit encore personne."}
                </p>
            ) : (
                <>
                    <ul className="max-h-[60vh] divide-y divide-slate-100 overflow-y-auto pr-1">
                        {items.map((member) => <MemberRow key={member.id} member={member} onFollowChange={onFollowChange} />)}
                    </ul>
                    {items.length < count && (
                        <button type="button" disabled={loading} onClick={() => setPage((p) => p + 1)}
                            className="mt-3 w-full rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                            {loading ? "Chargement…" : "Afficher plus"}
                        </button>
                    )}
                </>
            )}
        </Modal>
    );
}
