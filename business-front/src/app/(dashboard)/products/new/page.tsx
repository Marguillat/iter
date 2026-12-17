import type { Metadata } from "next"
import { Suspense } from "react"

import ProductNew from "@/views/ProductNew"

export const metadata: Metadata = { title: "Nouveau produit" }

export default function Page() {
  return (
    <Suspense>
      <ProductNew />
    </Suspense>
  )
}
