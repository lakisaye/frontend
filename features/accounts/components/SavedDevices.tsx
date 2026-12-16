"use client";

import { useEffect, useState } from "react";
import { Monitor, Smartphone } from "lucide-react";

import { Spinner } from "@/components/ui/spinner";
import { getErrorMessage } from "@/lib/api/errors";
import { listMySavedDevices, revokeSavedDevice, type SavedDevice } from "@/features/auth/services/saved-logins-service";

const DATE = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });

/** Appareils sur lesquels le compte est enregistré (connexion en un clic), avec retrait. */
export function SavedDevices() {
    const [devices, setDevices] = useState<SavedDevice[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [removing, setRemoving] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        listMySavedDevices(controller.signal).then(setDevices, (err) => {
            if (!controller.signal.aborted) setError(getErrorMessage(err));
        });
        return () => controller.abort();
    }, []);

    async function remove(device: SavedDevice) {
        setError(null);
        setRemoving(device.id);
        try {
            await revokeSavedDevice(device.id);
            setDevices((list) => (list ?? []).filter((item) => item.id !== device.id));
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setRemoving(null);
        }
    }

    return (
        <div className="space-y-4">
            <p className="text-sm text-slate-600">
                Sur ces appareils, votre compte s&apos;ouvre en un clic depuis la page de connexion, sans mot de passe.
                Changer votre mot de passe les retire tous.
            </p>

            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

            {devices === null && !error ? (
                <div className="h-16 skeleton rounded-xl" aria-busy="true" />
            ) : devices && devices.length === 0 ? (
                <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
                    Aucun appareil enregistré. Après une connexion, choisissez « Enregistrer » pour vous reconnecter en un clic.
                </p>
            ) : (
                <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                    {(devices ?? []).map((device) => {
                        const Icon = /Android|iOS/.test(device.device) ? Smartphone : Monitor;
                        return (
                            <li key={device.id} className="flex items-center gap-3 px-4 py-3">
                                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                                    <Icon className="size-4" aria-hidden="true" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-900">
                                        {device.device}
                                        {device.is_this_device && (
                                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                                Cet appareil
                                            </span>
                                        )}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        Enregistré le {DATE.format(new Date(device.created_at))}
                                        {device.last_used_at && <> · dernière connexion le {DATE.format(new Date(device.last_used_at))}</>}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => void remove(device)}
                                    disabled={removing !== null}
                                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                                >
                                    {removing === device.id && <Spinner />}
                                    Retirer
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
