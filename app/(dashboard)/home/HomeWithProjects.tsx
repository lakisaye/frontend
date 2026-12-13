"use client";

import { HomeFeed, type ComposerExtraKind } from "@/features/posts";
import { FeedProjectComposer } from "@/features/projects";

/** Type « Projet » du compositeur : publier dans le journal d'un de mes projets. */
const COMPOSER_KINDS: ComposerExtraKind[] = [
  { id: "project", label: "Projet", render: (onPublished) => <FeedProjectComposer onPublished={onPublished} /> },
];

/** Fil d'actualité, avec le type « Projet » fourni par le module projets. */
export function HomeWithProjects() {
  return <HomeFeed composerExtraKinds={COMPOSER_KINDS} />;
}
