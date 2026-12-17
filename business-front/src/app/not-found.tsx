import { redirect } from "next/navigation"

// Toute route inconnue renvoie vers le tableau de bord (comme le "*" du routeur Vite).
export default function NotFound() {
  redirect("/dashboard")
}
