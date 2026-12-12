"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { createOrganization } from "../services/organizations-service";
import { OrganizationForm } from "./OrganizationForm";

export function CreateOrganizationPage() {
    const router = useRouter();
    return (
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
            <Link href="/organizations" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900">
                <ArrowLeft className="size-3.5" aria-hidden="true" /> Toutes les organisations
            </Link>
            <header className="mt-4 border-b border-slate-200 pb-5">
                <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">Créer une organisation</h1>
                <p className="mt-1 text-sm text-slate-600">Vous en serez propriétaire et pourrez ensuite inviter votre équipe.</p>
            </header>
            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
                <OrganizationForm submitLabel="Créer l'organisation" onCancel={() => router.push("/organizations")}
                    onSubmit={async (data) => {
                        const organization = await createOrganization(data);
                        router.push(`/organizations/${organization.slug}`);
                    }} />
            </div>
        </div>
    );
}
