import { redirect } from "next/navigation";

/**
 * Racine (/) : le fil d'actualité vit sur /home, dans l'espace connecté
 * (Navbar, session, protection). Le proxy envoie vers /login sans session.
 */
export default function RootPage() {
  redirect("/home");
}
