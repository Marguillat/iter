import type { Metadata } from "next"
import { Suspense } from "react"

import Products from "@/views/Products"

export const metadata: Metadata = { title: "Produits" }

export default function Page() {
  return (
    <Suspense>
      <Products />
    </Suspense>
  )
}
