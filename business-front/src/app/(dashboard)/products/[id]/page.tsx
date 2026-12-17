import type { Metadata } from "next"

import ProductDetail from "@/views/ProductDetail"

export const metadata: Metadata = { title: "Fiche produit" }

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <ProductDetail id={decodeURIComponent(id)} />
}
