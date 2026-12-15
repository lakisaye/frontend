"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import dynamic from "next/dynamic";

import { Skeleton } from "@/components/shared/skeletons";

import { createOrganization } from "../services/organizations-service";
import { PageHeaderCard } from "@/components/shared/Card";

// Formulaire (react-hook-form + zod) chargé à la demande : cette page est exportée par
// l'index du module, importé par d'autres pages (profil…) qui n'en ont pas besoin.
const OrganizationForm = dynamic(() => import("./OrganizationForm").then((m) => m.OrganizationForm), {
    loading: () => <Skeleton className="mt-6 h-96 rounded-xl" />,
});

export function CreateOrganizationPage() {
    const router = useRouter();
    return (
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
            <Link href="/organizations" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900">
                <ArrowLeft className="size-3.5" aria-hidden="true" /> Toutes les organisations
            </Link>
            <PageHeaderCard className="mt-4" title="Créer une organisation"
                description="Vous en serez propriétaire et pourrez ensuite inviter votre équipe.">
                <OrganizationForm submitLabel="Créer l'organisation" onCancel={() => router.push("/organizations")}
                    onSubmit={async (data) => {
                        const organization = await createOrganization(data);
                        router.push(`/organizations/${organization.slug}`);
                    }} />
            </PageHeaderCard>
        </div>
    );
}
