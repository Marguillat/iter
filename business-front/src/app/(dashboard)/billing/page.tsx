import type { Metadata } from "next"

import Billing from "@/views/Billing"

export const metadata: Metadata = { title: "Facturation" }

export default function Page() {
  return <Billing />
}
