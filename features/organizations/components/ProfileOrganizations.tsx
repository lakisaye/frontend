"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { Hint } from "@/components/shared/Hint";
import { useSession } from "@/features/auth/components/SessionProvider";
import { memberOrganizationsQuery } from "../queries";
import { OrganizationLogo } from "./OrganizationLogo";

/**
 * Carte « Organisations » de la colonne latérale du profil (logos, à la GitHub).
 * Sans `username`, affiche celles du membre connecté. Masquée s'il n'y en a aucune.
 */
export function ProfileOrganizations({ username }: { username?: string }) {
    const { user } = useSession();
    const member = username ?? user?.username;
    const { data } = useQuery({ ...memberOrganizationsQuery(member ?? ""), enabled: Boolean(member) });
    const items = data?.results ?? [];

    if (items.length === 0) return null;
    return (
        <section id="organizations" aria-labelledby="organizations-title" className="surface p-5">
            <h2 id="organizations-title" className="font-display text-sm font-semibold text-slate-900">Organisations</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
                {items.map((org) => (
                    <li key={org.id}>
                        <Hint label={org.name}>
                            <Link href={`/organizations/${org.slug}`} aria-label={org.name}
                                className="block rounded-lg ring-offset-2 hover:ring-2 hover:ring-blue-200">
                                <OrganizationLogo name={org.name} src={org.logo} size="md" />
                            </Link>
                        </Hint>
                    </li>
                ))}
            </ul>
        </section>
    );
}
