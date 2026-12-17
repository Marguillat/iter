import type { Metadata } from "next"

import Settings from "@/views/Settings"

export const metadata: Metadata = { title: "Paramètres" }

export default function Page() {
  return <Settings />
}
