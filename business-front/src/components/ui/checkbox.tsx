import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

function Checkbox({
  checked,
  onCheckedChange,
  className,
  ...props
}: {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  className?: string
} & Omit<React.ComponentProps<"button">, "onChange">) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      data-slot="checkbox"
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "flex size-4 shrink-0 items-center justify-center rounded-sm border border-input shadow-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        checked && "border-primary bg-primary text-primary-foreground",
        className
      )}
      {...props}
    >
      {checked && <Check className="size-3.5" />}
    </button>
  )
}

export { Checkbox }
