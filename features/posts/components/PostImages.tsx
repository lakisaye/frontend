import type { PostImage } from "../types";

/** Grille d'images (1 à 4), à la manière des réseaux sociaux. */
export function PostImages({ images }: { images: PostImage[] }) {
    if (images.length === 0) return null;
    const single = images.length === 1;
    return (
        <div className={`mt-4 grid gap-1 overflow-hidden rounded-lg border border-slate-200 ${single ? "" : "grid-cols-2"}`}>
            {images.map((img, i) => (
                <a key={img.id} href={img.image ?? undefined} target="_blank" rel="noopener noreferrer"
                    className={`block bg-slate-100 ${images.length === 3 && i === 0 ? "row-span-2" : ""}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- image servie par le backend (media) */}
                    <img src={img.image ?? undefined} alt={img.alt || "Image de la publication"} loading="lazy"
                        width={img.width} height={img.height}
                        className={`h-full w-full object-cover ${single ? "max-h-[480px]" : "aspect-square"}`} />
                </a>
            ))}
        </div>
    );
}
