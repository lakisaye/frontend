import type { Schemas } from "@/lib/api/types";

export type Notification = Schemas["Notification"];
export type NotificationKind = Schemas["NotificationKindEnum"];
export type NotificationCategory = Schemas["NotificationCategoryEnum"];
export type NotificationCount = Schemas["NotificationCount"];
export type NotificationActor = Notification["actors"][number];
export type NotificationFilter = "all" | "unread" | NotificationCategory;
