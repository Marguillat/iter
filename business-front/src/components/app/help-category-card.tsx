import type { LucideIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"

export function HelpCategoryCard({
  icon: Icon,
  title,
  description,
  count,
}: {
  icon: LucideIcon
  title: string
  description: string
  count: number
}) {
  return (
    <Card className="h-full">
      <CardContent className="flex flex-col items-start gap-3">
        <span className="flex size-8 items-center justify-center rounded-lg border bg-muted">
          <Icon className="size-4" aria-hidden />
        </span>
        <h2 className="text-base font-medium">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
        <Badge variant="secondary">{count} articles</Badge>
      </CardContent>
    </Card>
  )
}
