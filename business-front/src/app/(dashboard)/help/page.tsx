import type { Metadata } from "next"

import Help from "@/views/Help"

export const metadata: Metadata = { title: "Centre d'aide" }

export default function Page() {
  return <Help />
}
