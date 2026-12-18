"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-horizontal:flex-col",
        className
      )}
      {...props}
    />
  )
}

/*
 * Variantes Lakisaye ajoutées à celles de shadcn (default, line) :
 * - segmented : sélecteur gris, onglet actif blanc (filtres, choix de mode) ;
 * - primary   : sections d'une page, onglet actif bleu plein ;
 * - dark      : filtres de liste, onglet actif slate-900 ;
 * - soft      : sous-sections, onglet actif bleu pâle ;
 * - chip      : pastilles bordées qui passent à la ligne.
 * Taille du texte, marges et défilement restent sur le TabsList de chaque écran.
 */
const tabsListVariants = cva("group/tabs-list", {
  variants: {
    variant: {
      default:
        "inline-flex w-fit items-center justify-center rounded-lg bg-muted p-[3px] text-muted-foreground group-data-horizontal/tabs:h-8 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col",
      line:
        "inline-flex w-fit items-center justify-center gap-1 rounded-none bg-transparent p-[3px] text-muted-foreground group-data-horizontal/tabs:h-8 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col",
      segmented: "flex items-center gap-1 rounded-lg bg-slate-100 p-1",
      primary: "flex items-center gap-1",
      dark: "flex items-center gap-1",
      soft: "flex items-center gap-1",
      chip: "flex flex-wrap items-center gap-1.5",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

type TabsVariant = NonNullable<VariantProps<typeof tabsListVariants>["variant"]>

const TabsVariantContext = React.createContext<TabsVariant>("default")

function TabsList({
  className,
  variant = "default",
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  const value = variant ?? "default"
  return (
    <TabsVariantContext.Provider value={value}>
      <TabsPrimitive.List
        data-slot="tabs-list"
        data-variant={value}
        className={cn(tabsListVariants({ variant: value }), className)}
        {...props}
      />
    </TabsVariantContext.Provider>
  )
}

// Styles d'origine shadcn, conservés pour les variantes default et line.
const shadcnTrigger = [
  "relative h-[calc(100%-1px)] flex-1 justify-center rounded-md border border-transparent px-1.5 py-0.5 text-sm font-medium text-foreground/60 group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring has-data-[icon=inline-end]:pr-1 has-data-[icon=inline-start]:pl-1 dark:text-muted-foreground dark:hover:text-foreground group-data-[variant=default]/tabs-list:data-active:shadow-sm group-data-[variant=line]/tabs-list:data-active:shadow-none [&_svg:not([class*='size-'])]:size-4",
  "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
  "data-active:bg-background data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground",
  "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100",
].join(" ")

const tabsTriggerVariants = cva(
  "inline-flex items-center gap-1.5 whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: shadcnTrigger,
        line: shadcnTrigger,
        segmented:
          "shrink-0 justify-center rounded-md px-3 py-1.5 font-medium text-slate-600 not-data-active:hover:text-slate-900 data-active:bg-white data-active:font-semibold data-active:text-slate-900 data-active:shadow-xs",
        primary:
          "shrink-0 rounded-lg px-3.5 py-2 text-slate-600 not-data-active:hover:bg-slate-100 not-data-active:hover:text-slate-900 data-active:bg-blue-700 data-active:font-semibold data-active:text-white",
        dark:
          "shrink-0 rounded-md px-3 py-1.5 text-slate-600 not-data-active:hover:bg-slate-100 not-data-active:hover:text-slate-900 data-active:bg-slate-900 data-active:font-semibold data-active:text-white",
        soft:
          "shrink-0 rounded-lg px-3 py-1.5 font-medium text-slate-600 not-data-active:hover:bg-slate-100 not-data-active:hover:text-slate-900 data-active:bg-blue-50 data-active:font-semibold data-active:text-blue-700",
        chip:
          "rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-600 not-data-active:hover:border-slate-300 not-data-active:hover:text-slate-900 data-active:border-blue-700 data-active:bg-blue-700 data-active:text-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  const variant = React.useContext(TabsVariantContext)
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(tabsTriggerVariants({ variant }), className)}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
