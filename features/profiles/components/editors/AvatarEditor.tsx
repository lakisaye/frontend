"use client";

import { useRef, useState } from "react";
import { Camera, Trash2 } from "lucide-react";

import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { deleteAvatar, uploadAvatar } from "../../services/profiles-service";
import type { Profile } from "../../types";
import { ProfileAvatar } from "../ProfileAvatar";

const MAX_BYTES = 2 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp";

/** Avatar du propriétaire avec boutons « changer » / « retirer ». */
export function AvatarEditor({ profile, name, onChange }: {
    profile: Profile;
    name: string;
    onChange: (profile: Profile) => void;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFile = async (file: File | undefined) => {
        if (!file) return;
        setError(null);
        if (!ACCEPT.split(",").includes(file.type)) {
            setError("Formats acceptés : JPG, PNG ou WebP.");
            return;
        }
        if (file.size > MAX_BYTES) {
            setError("L'image dépasse 2 Mo.");
            return;
        }
        setPending(true);
        try {
            onChange(await uploadAvatar(file));
        } catch (err) {
            setError(getFieldErrors(err).avatar ?? getErrorMessage(err));
        } finally {
            setPending(false);
            if (inputRef.current) inputRef.current.value = "";
        }
    };

    const handleRemove = async () => {
        setPending(true);
        setError(null);
        try {
            await deleteAvatar();
            onChange({ ...profile, avatar: null });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setPending(false);
        }
    };

    return (
        <div className="relative">
            <div className="group relative rounded-full bg-white p-1.5 shadow-sm ring-1 ring-slate-200/80">
                <ProfileAvatar name={name} src={profile.avatar} size="xl" className={pending ? "opacity-50" : ""} />
                <button type="button" disabled={pending} onClick={() => inputRef.current?.click()}
                    aria-label="Changer la photo de profil"
                    className="absolute inset-1.5 flex items-center justify-center rounded-full bg-slate-950/0 text-white opacity-0 transition group-hover:bg-slate-950/45 group-hover:opacity-100 focus-visible:bg-slate-950/45 focus-visible:opacity-100">
                    <Camera className="size-6" />
                </button>
                {pending && <span className="absolute inset-0 m-auto size-8 animate-spin rounded-full border-2 border-blue-200 border-t-blue-700" />}
            </div>
            {profile.avatar && !pending && (
                <button type="button" onClick={() => void handleRemove()} aria-label="Retirer la photo"
                    className="absolute right-0 bottom-1 rounded-full border border-slate-200 bg-white p-1.5 text-slate-500 shadow-sm hover:text-red-600">
                    <Trash2 className="size-3.5" />
                </button>
            )}
            <input ref={inputRef} type="file" accept={ACCEPT} className="sr-only" tabIndex={-1}
                aria-label="Fichier de la photo de profil"
                onChange={(e) => void handleFile(e.target.files?.[0])} />
            {error && <p role="alert" className="absolute top-full left-0 mt-1 w-56 text-xs text-red-600">{error}</p>}
        </div>
    );
}
