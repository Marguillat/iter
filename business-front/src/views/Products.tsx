"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Plus,
  Search,
} from "lucide-react"

import { PageHeader } from "@/components/app/page-header"
import { EmptyProducts, ProductsTable } from "@/components/app/products-table"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { NativeSelect } from "@/components/ui/native-select"
import { Sheet } from "@/components/ui/sheet"
import { useProducts } from "@/data/use-products"
import type { ProductStatus } from "@/data/mock"

const PAGE_SIZE = 10

type Filters = { category: string; status: "" | ProductStatus; country: string }
const noFilters: Filters = { category: "", status: "", country: "" }

export default function Products() {
  const router = useRouter()
  const params = useSearchParams()
  const { products } = useProducts()
  const [query, setQuery] = useState(params.get("q") ?? "")
  const [filtersOpen, setFiltersOpen] = useState(params.get("filters") === "1")
  const [filters, setFilters] = useState<Filters>(noFilters)
  const [draft, setDraft] = useState<Filters>(noFilters)
  const [page, setPage] = useState(1)

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category))],
    [products]
  )
  const countries = useMemo(
    () => [...new Set(products.map((p) => p.country))],
    [products]
  )

  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          `${p.id} ${p.name} ${p.category} ${p.supplier}`
            .toLowerCase()
            .includes(query.toLowerCase()) &&
          (!filters.category || p.category === filters.category) &&
          (!filters.status || p.status === filters.status) &&
          (!filters.country || p.country === filters.country)
      ),
    [products, query, filters]
  )
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pageCount)
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const activeCount = Object.values(filters).filter(Boolean).length

  return (
    <>
      <PageHeader title="Produits">
        <div className="flex h-9 w-[200px] items-center gap-2 rounded-lg border bg-background px-3 shadow-xs">
          <Search className="size-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder="Rechercher"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
        <Button
          variant="outline"
          size="lg"
          className="px-4"
          onClick={() => {
            setDraft(filters)
            setFiltersOpen(true)
          }}
        >
          <Filter />
          Filtrer{activeCount > 0 && ` (${activeCount})`}
        </Button>
        <span className="hidden h-6 w-px bg-border sm:block" />
        <Button variant="outline" size="lg" className="px-4">
          <Download />
          Importer CSV
        </Button>
        <Button
          size="lg"
          className="px-4"
          nativeButton={false}
          render={<Link href="/products/new" />}
        >
          <Plus />
          Nouveau produit
        </Button>
      </PageHeader>

      <Card className="gap-4 px-6 pt-6 pb-3 shadow-xs">
        {products.length === 0 ? (
          <EmptyProducts onCreate={() => router.push("/products/new")} />
        ) : (
          <>
            <ProductsTable products={rows} />
            {rows.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Aucun produit ne correspond à votre recherche.
              </p>
            )}
            <div className="flex items-center justify-between py-3 text-sm">
              <span className="text-muted-foreground">
                {filtered.length} produit{filtered.length > 1 && "s"}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">
                  Page {current} sur {pageCount}
                </span>
                <Button
                  variant="outline"
                  size="lg"
                  disabled={current <= 1}
                  onClick={() => setPage(current - 1)}
                >
                  <ChevronLeft />
                  Précédent
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  disabled={current >= pageCount}
                  onClick={() => setPage(current + 1)}
                >
                  Suivant
                  <ChevronRight />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      <Sheet
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        title="Filtres"
        description="Affinez la liste des produits."
        footer={
          <>
            <Button
              variant="outline"
              size="lg"
              className="flex-1"
              onClick={() => {
                setDraft(noFilters)
                setFilters(noFilters)
                setFiltersOpen(false)
              }}
            >
              Réinitialiser
            </Button>
            <Button
              size="lg"
              className="flex-1"
              onClick={() => {
                setFilters(draft)
                setPage(1)
                setFiltersOpen(false)
              }}
            >
              Appliquer
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="f-cat">Catégorie</Label>
            <NativeSelect
              id="f-cat"
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
            >
              <option value="">Toutes</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </NativeSelect>
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="f-status">Statut</Label>
            <NativeSelect
              id="f-status"
              value={draft.status}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  status: e.target.value as Filters["status"],
                })
              }
            >
              <option value="">Tous</option>
              <option>Validé</option>
              <option>En cours</option>
              <option>À risque</option>
            </NativeSelect>
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="f-country">Pays de fabrication</Label>
            <NativeSelect
              id="f-country"
              value={draft.country}
              onChange={(e) => setDraft({ ...draft, country: e.target.value })}
            >
              <option value="">Tous</option>
              {countries.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </NativeSelect>
          </div>
        </div>
      </Sheet>
    </>
  )
}
