import { Github, Gitlab, Globe, Layers, Link2, Linkedin, Rss, Twitter, type LucideIcon } from "lucide-react";

import type { LinkKind } from "../types";

const ICONS: Record<LinkKind, LucideIcon> = {
    github: Github,
    gitlab: Gitlab,
    linkedin: Linkedin,
    stackoverflow: Layers,
    x: Twitter,
    website: Globe,
    blog: Rss,
    other: Link2,
};

export function LinkIcon({ kind, className = "size-4" }: { kind: LinkKind | undefined; className?: string }) {
    const Icon = ICONS[kind ?? "other"];
    return <Icon className={className} aria-hidden="true" />;
}

/** « github.com/ada » : adresse lisible, sans protocole ni barre finale. */
export function prettyUrl(url: string): string {
    return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}
