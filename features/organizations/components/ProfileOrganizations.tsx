"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { useSession } from "@/features/auth/components/SessionProvider";
import { isAbortError } from "@/lib/api/query";

import { listOrganizations } from "../services/organizations-service";
import type { OrganizationSummary } from "../types";
import { OrganizationLogo } from "./OrganizationLogo";

/**
 * Carte « Organisations » de la colonne latérale du profil (logos, à la GitHub).
 * Sans `username`, affiche celles du membre connecté. Masquée s'il n'y en a aucune.
 */
export function ProfileOrganizations({ username }: { username?: string }) {
    const { user } = useSession();
    const member = username ?? user?.username;
    const [items, setItems] = useState<OrganizationSummary[]>([]);

    useEffect(() => {
        if (!member) return;
        const controller = new AbortController();
        listOrganizations({ member }, controller.signal)
            .then((data) => setItems(data.results))
            .catch((err: unknown) => { if (!isAbortError(err)) setItems([]); });
        return () => controller.abort();
    }, [member]);

    if (items.length === 0) return null;
    return (
        <section id="organizations" aria-labelledby="organizations-title" className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 id="organizations-title" className="font-display text-sm font-semibold text-slate-900">Organisations</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
                {items.map((org) => (
                    <li key={org.id}>
                        <Link href={`/organizations/${org.slug}`} title={org.name} aria-label={org.name}
                            className="block rounded-lg ring-offset-2 hover:ring-2 hover:ring-blue-200">
                            <OrganizationLogo name={org.name} src={org.logo} size="md" />
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
