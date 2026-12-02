import { useEffect, useState } from "react"

import { mockProducts, type MockProduct, type ProductStatus } from "@/data/mock"
import { listProducts } from "@/services/api"

function toStatus(raw: string | null): ProductStatus {
  const s = (raw ?? "").toLowerCase()
  if (/valid|publi|conform/.test(s)) return "Validé"
  if (/risk|risque|expir/.test(s)) return "À risque"
  return "En cours"
}

// Charge le catalogue depuis l'API ; retombe sur les donnees de demonstration
// si l'API est indisponible ou vide.
export function useProducts() {
  const [products, setProducts] = useState<MockProduct[]>(mockProducts)
  const [loading, setLoading] = useState(true)
  const [demo, setDemo] = useState(true)

  useEffect(() => {
    let cancelled = false
    listProducts()
      .then((data) => {
        if (cancelled || data.length === 0) return
        setDemo(false)
        setProducts(
          data.map((p, i) => ({
            id: p.gtin,
            name: p.name,
            category: p.stage_name ?? "—",
            createdAt: new Date(Date.UTC(2026, 10, 18 - i)).toISOString(),
            country: "—",
            countryCode: "",
            supplier: p.brand,
            status: toStatus(p.product_status),
          }))
        )
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return { products, loading, demo }
}
