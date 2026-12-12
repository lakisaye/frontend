"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Trash2 } from "lucide-react";

import { Modal } from "@/components/forms/Modal";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { deleteLogo, updateOrganization, uploadLogo } from "../services/organizations-service";
import type { Organization } from "../types";
import { OrganizationForm } from "./OrganizationForm";
import { OrganizationLogo } from "./OrganizationLogo";

const MAX_BYTES = 2 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp";

export function EditOrganizationDialog({ organization, open, onClose, onSaved }: {
    organization: Organization;
    open: boolean;
    onClose: () => void;
    onSaved: (organization: Organization) => void;
}) {
    const router = useRouter();
    return (
        <Modal open={open} onClose={onClose} title="Modifier l'organisation" description="Ces informations sont publiques." size="lg">
            <div className="space-y-5">
                <LogoEditor organization={organization} onChange={onSaved} />
                {open && (
                    <OrganizationForm organization={organization} submitLabel="Enregistrer" onCancel={onClose}
                        onSubmit={async (data) => {
                            const updated = await updateOrganization(organization.slug, data);
                            onSaved(updated);
                            onClose();
                            if (updated.slug !== organization.slug) router.replace(`/organizations/${updated.slug}`);
                        }} />
                )}
            </div>
        </Modal>
    );
}

function LogoEditor({ organization, onChange }: { organization: Organization; onChange: (o: Organization) => void }) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFile = async (file: File | undefined) => {
        if (!file) return;
        setError(null);
        if (!ACCEPT.split(",").includes(file.type)) return setError("Formats acceptés : JPG, PNG ou WebP.");
        if (file.size > MAX_BYTES) return setError("L'image dépasse 2 Mo.");
        setPending(true);
        try {
            onChange(await uploadLogo(organization.slug, file));
        } catch (err) {
            setError(getFieldErrors(err).logo ?? getErrorMessage(err));
        } finally {
            setPending(false);
            if (inputRef.current) inputRef.current.value = "";
        }
    };

    const remove = async () => {
        setPending(true);
        setError(null);
        try {
            onChange(await deleteLogo(organization.slug));
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setPending(false);
        }
    };

    return (
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 p-3">
            <OrganizationLogo name={organization.name} src={organization.logo} size="lg" className={pending ? "opacity-50" : ""} />
            <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-800">Logo</p>
                <p className="text-xs text-slate-500">Carré conseillé · JPG, PNG ou WebP · 2 Mo max.</p>
                {error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
            </div>
            <div className="flex gap-2">
                {organization.logo && (
                    <button type="button" disabled={pending} onClick={() => void remove()} aria-label="Retirer le logo"
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-red-600 disabled:opacity-50">
                        <Trash2 className="size-4" />
                    </button>
                )}
                <button type="button" disabled={pending} onClick={() => inputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                    <ImagePlus className="size-4" /> {organization.logo ? "Changer" : "Ajouter un logo"}
                </button>
            </div>
            <input ref={inputRef} type="file" accept={ACCEPT} className="sr-only" tabIndex={-1} aria-label="Fichier du logo"
                onChange={(e) => void handleFile(e.target.files?.[0])} />
        </div>
    );
}
