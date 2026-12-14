"use client";

import type { ComponentProps } from "react";
import { m, type Variants } from "motion/react";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.035, delayChildren: 0.02 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: "easeOut" } },
};

/**
 * Liste ou grille dont les éléments apparaissent en cascade.
 * Les éléments ajoutés ensuite (« voir plus », filtres) apparaissent en fondu.
 *
 *   <Stagger className="grid grid-cols-3 gap-4">
 *     {items.map((x) => <StaggerItem key={x.id}>…</StaggerItem>)}
 *   </Stagger>
 */
export function Stagger(props: ComponentProps<typeof m.div>) {
  return <m.div variants={container} initial="hidden" animate="show" {...props} />;
}

/** Élément d'un <Stagger>. */
export function StaggerItem(props: ComponentProps<typeof m.div>) {
  return <m.div variants={item} {...props} />;
}
