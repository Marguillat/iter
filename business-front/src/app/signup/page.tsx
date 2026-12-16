import type { Metadata } from "next"

import Signup from "@/views/Signup"

export const metadata: Metadata = { title: "Créer un compte" }

export default function Page() {
  return <Signup />
}
