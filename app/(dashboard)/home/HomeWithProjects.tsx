"use client";

import dynamic from "next/dynamic";

import { HomeFeed, type ComposerExtraKind } from "@/features/posts";
import { FeedProjectComposer } from "@/features/projects";

// Chargé seulement si l'on choisit « Question ».
const FeedQuestionComposer = dynamic(() => import("@/features/qa/components/FeedQuestionComposer").then((m) => m.FeedQuestionComposer), { ssr: false });

/** Types fournis par d'autres modules : une question publique, ou le journal d'un de mes projets. */
const COMPOSER_KINDS: ComposerExtraKind[] = [
  { id: "question", label: "Question", render: (onPublished) => <FeedQuestionComposer onPublished={() => onPublished()} /> },
  { id: "project", label: "Projet", render: (onPublished) => <FeedProjectComposer onPublished={onPublished} /> },
];

/** Fil d'actualité, avec les types « Question » et « Projet » du compositeur. */
export function HomeWithProjects() {
  return <HomeFeed composerExtraKinds={COMPOSER_KINDS} />;
}
