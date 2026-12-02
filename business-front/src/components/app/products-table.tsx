import { Link } from "react-router"

import { StatusBadge } from "@/components/app/status-badge"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { MockProduct } from "@/data/mock"
import { flagEmoji, formatDate } from "@/lib/format"

export function ProductsTable({
  products,
  firstColumn = "Produit",
}: {
  products: MockProduct[]
  firstColumn?: string
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{firstColumn}</TableHead>
          <TableHead>Catégorie</TableHead>
          <TableHead>Date de création</TableHead>
          <TableHead>Pays de fabrication</TableHead>
          <TableHead>Fournisseur</TableHead>
          <TableHead className="w-[195px]">Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((p) => (
          <TableRow key={p.id} className="hover:bg-muted/40">
            <TableCell>
              <Link
                to={`/products/${encodeURIComponent(p.id.replace("#", ""))}`}
                className="flex items-center gap-2"
              >
                <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-base">
                  👕
                </span>
                <span>{p.id}</span>
              </Link>
            </TableCell>
            <TableCell>
              <Badge variant="secondary">{p.category}</Badge>
            </TableCell>
            <TableCell>{formatDate(p.createdAt)}</TableCell>
            <TableCell>
              <span className="flex items-center gap-2">
                {p.countryCode && (
                  <span aria-hidden>{flagEmoji(p.countryCode)}</span>
                )}
                {p.country}
              </span>
            </TableCell>
            <TableCell>{p.supplier}</TableCell>
            <TableCell>
              <StatusBadge status={p.status} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export function EmptyProducts({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-col items-center gap-6 px-6 py-12 text-center">
      <div className="flex flex-col gap-2">
        <p className="text-xl leading-6 font-semibold">
          Créez votre premier produit
        </p>
        <p className="max-w-xl text-sm text-muted-foreground">
          Ajoutez un produit pour générer son passeport numérique (DPP) et le
          rendre accessible via QR code.
        </p>
      </div>
      <button
        type="button"
        onClick={onCreate}
        className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/80"
      >
        + Nouveau produit
      </button>
    </div>
  )
}
