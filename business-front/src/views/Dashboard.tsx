"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Check,
  Download,
  FileClock,
  FileX,
  Filter,
  Info,
  Plus,
  Search,
  Tag,
  TrendingUp,
} from "lucide-react"

import { EmptyProducts, ProductsTable } from "@/components/app/products-table"
import { PageHeader } from "@/components/app/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useProducts } from "@/data/use-products"

function StatCard({
  title,
  value,
  icon: Icon,
  trend,
}: {
  title: string
  value: number
  icon: typeof Check
  trend?: string
}) {
  return (
    <Card className="gap-8 p-6 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-[10px] border">
            <Icon className="size-[18px]" />
          </span>
          <span className="text-xl leading-6 font-semibold">{title}</span>
        </div>
        <Info className="size-5 text-muted-foreground" />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-3xl leading-[30px] font-semibold tracking-[-0.03em]">
          {value}
        </span>
        {trend && (
          <Badge variant="outline" className="h-auto rounded-lg py-0.5">
            <TrendingUp />
            {trend}
          </Badge>
        )}
      </div>
    </Card>
  )
}

export default function Dashboard() {
  const router = useRouter()
  const { products } = useProducts()
  const [query, setQuery] = useState("")
  const [empty, setEmpty] = useState(false)

  const shown = useMemo(() => (empty ? [] : products), [empty, products])
  const counts = useMemo(
    () => ({
      valid: shown.filter((p) => p.status === "Validé").length,
      progress: shown.filter((p) => p.status === "En cours").length,
      risk: shown.filter((p) => p.status === "À risque").length,
    }),
    [shown]
  )
  const completion = shown.length
    ? Math.round((counts.valid / shown.length) * 100)
    : 0
  const recent = shown
    .filter((p) =>
      `${p.id} ${p.category}`.toLowerCase().includes(query.toLowerCase())
    )
    .slice(0, 4)

  return (
    <>
      <PageHeader title="Dashboard">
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

      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Validés"
          value={counts.valid}
          icon={Check}
          trend="20.8%"
        />
        <StatCard
          title="En cours"
          value={counts.progress}
          icon={FileClock}
          trend="20.8%"
        />
        <StatCard
          title="À risque"
          value={counts.risk}
          icon={FileX}
          trend="20.8%"
        />
        <StatCard title="Produits" value={shown.length} icon={Tag} />
      </div>

      <Card className="gap-6 p-6 shadow-xs">
        <CardHeader className="gap-2 p-0">
          <CardTitle className="text-xl leading-6 font-semibold">
            Taux de complétion
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Le taux de complétion indique la part de vos produits disposant d’un
            DPP publié.
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-2.5 p-0">
          <div className="flex justify-between text-sm font-medium">
            <span>0%</span>
            <span>100%</span>
          </div>
          <Progress value={completion} />
        </CardContent>
      </Card>

      <Card className="gap-0 px-6 py-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b py-6">
          <div className="flex items-center gap-4">
            <span className="flex size-8 items-center justify-center rounded-[10px] border bg-muted">
              <Tag className="size-[18px]" />
            </span>
            <span className="text-xl leading-6 font-semibold">
              Produits récents
            </span>
            <Button
              variant="outline"
              className="h-8 px-3"
              nativeButton={false}
              render={<Link href="/products" />}
            >
              Tout voir
            </Button>
          </div>
          {shown.length > 0 && (
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-[200px] items-center gap-2 rounded-lg border bg-background px-3 shadow-xs">
                <Search className="size-4 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
              </div>
              <Button
                variant="outline"
                size="lg"
                className="px-4"
                nativeButton={false}
                render={<Link href="/products?filters=1" />}
              >
                <Filter />
                Filtrer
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
            </div>
          )}
        </div>
        {shown.length === 0 ? (
          <EmptyProducts onCreate={() => router.push("/products/new")} />
        ) : (
          <ProductsTable products={recent} firstColumn="Produits" />
        )}
      </Card>

      {/* Bascule de demonstration de l'etat vide (variante Empty de la maquette). */}
      <button
        type="button"
        onClick={() => setEmpty((e) => !e)}
        className="self-start text-xs text-muted-foreground underline"
      >
        {empty ? "Afficher les produits" : "Voir l’état vide"}
      </button>
    </>
  )
}
