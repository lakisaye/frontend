import { Download, FileText } from "lucide-react";

import { formatSize } from "@/features/opportunities/constants";

import type { MessageAttachment } from "../types";

/** Fichiers d'un message : les images s'affichent, le reste se télécharge. `compact` : images en vignettes. */
export function Attachments({ items, compact = false }: { items: readonly MessageAttachment[]; compact?: boolean }) {
    const images = items.filter((item) => item.kind === "image");
    const files = items.filter((item) => item.kind !== "image");
    return (
        <div className="mt-2 space-y-2">
            {images.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                    {images.map((image) => (
                        <li key={image.id} className="max-w-full">
                            <a href={image.url} target="_blank" rel="noopener" className="block overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                                {/* Image privée, servie par une adresse qui vérifie la session : pas d'optimiseur Next. */}
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={image.url} alt={image.name} loading="lazy" width={image.width ?? undefined} height={image.height ?? undefined}
                                    className={`h-auto w-auto max-w-full object-contain sm:max-w-sm ${compact ? "max-h-24" : "max-h-72"}`} />
                            </a>
                        </li>
                    ))}
                </ul>
            )}
            {files.map((file) => (
                <a key={file.id} href={file.url} download={file.name}
                    className="flex max-w-sm items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 hover:bg-slate-100">
                    <FileText className="size-4 shrink-0 text-blue-700" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-slate-900">{file.name}</span>
                        <span className="block text-[11px] text-slate-500">{formatSize(file.size)}</span>
                    </span>
                    <Download className="size-4 shrink-0 text-slate-500" aria-hidden="true" />
                    <span className="sr-only">Télécharger</span>
                </a>
            ))}
        </div>
    );
}
