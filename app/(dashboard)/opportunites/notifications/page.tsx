import { redirect } from "next/navigation";

/** Notifications du module : le centre de notifications, filtré sur la catégorie Emplois. */
export default function Route() {
  redirect("/notifications?categorie=job");
}
