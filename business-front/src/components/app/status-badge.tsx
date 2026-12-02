import { CircleCheck, Clock, TriangleAlert } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type { ProductStatus } from "@/data/mock"
import { cn } from "@/lib/utils"

const styles: Record<ProductStatus, string> = {
  Validé: "border-green-200 bg-green-50 text-green-700",
  "En cours": "border-amber-200 bg-amber-50 text-amber-700",
  "À risque": "border-red-200 bg-red-50 text-red-700",
}

const icons = {
  Validé: CircleCheck,
  "En cours": Clock,
  "À risque": TriangleAlert,
} as const

export function StatusBadge({ status }: { status: ProductStatus }) {
  const Icon = icons[status]
  return (
    <Badge
      variant="outline"
      className={cn("h-6 rounded-lg px-3 py-1 font-normal", styles[status])}
    >
      <Icon />
      {status}
    </Badge>
  )
}
