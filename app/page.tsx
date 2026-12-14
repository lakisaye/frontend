import { redirect } from "next/navigation";

// Simple redirection, sans interface : rien à valider pour la navigation instantanée.
export const instant = false;

/**
 * Racine (/) : le fil d'actualité vit sur /home, dans l'espace connecté
 * (Navbar, session, protection). Le proxy envoie vers /login sans session.
 */
export default function RootPage() {
  redirect("/home");
}
