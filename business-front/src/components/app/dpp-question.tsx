"use client"

import { useRef, useState, type ReactNode } from "react"
import {
  Check,
  CircleCheck,
  CircleSlash,
  DropletOff,
  FileCheck,
  FileText,
  Globe,
  Info,
  Lock,
  Pencil,
  Plus,
  ShieldCheck,
  Shirt,
  Sparkles,
  Trash2,
  TriangleAlert,
  Upload,
  WashingMachine,
  Wind,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import {
  carePictos,
  classifyDoc,
  compTotal,
  countryOf,
  formatSize,
  readComposition,
  readDocs,
  sizeRange,
  splitList,
  TAG_SDS,
  withDocs,
  type CompRow,
  type DppBadge,
  type DppField,
  type DppSection,
  type DppValues,
} from "@/data/dpp"
import { cn } from "@/lib/utils"

const BADGE_ICON = { globe: Globe, lock: Lock, shield: ShieldCheck }

export const isFilled = (f: DppField, v: DppValues) =>
  !!v[f.key]?.trim() || (!!f.extra && !!v[f.extra.key]?.trim())

// Pastille de visibilite (Public / B2B + Autorités...) + infobulle.
export function VisibilityBadge({
  badge,
  tip,
}: {
  badge: DppBadge
  tip?: string
}) {
  const Icon = BADGE_ICON[badge.icon]
  return (
    <span className="inline-flex items-center gap-1.5 normal-case">
      <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
        <Icon className="size-3" />
        {badge.label}
      </span>
      {tip && (
        <span
          title={tip}
          tabIndex={0}
          aria-label={tip}
          className="text-muted-foreground"
        >
          <Info className="size-3.5" />
        </span>
      )}
    </span>
  )
}

const HintLine = ({ children }: { children: ReactNode }) => (
  <p className="flex gap-2 text-sm text-muted-foreground">
    <Info className="mt-0.5 size-4 shrink-0" />
    <span>{children}</span>
  </p>
)

const CARE_ICON = {
  wash30: WashingMachine,
  nobleach: DropletOff,
  iron: Shirt,
  nodry: Wind,
}

// Valeur affichee dans la ligne "reponse validee".
export function displayValue(f: DppField, v: DppValues) {
  const raw = v[f.key] ?? ""
  if (f.type === "pictos")
    return splitList(raw)
      .map((s, i) => (i ? s.toLowerCase() : s))
      .join(", ")
  if (f.extra && v[f.extra.key]) {
    const extra =
      `${f.extra.label.split(" ")[0].toLowerCase()} ${f.extra.label.split(" ")[1] ?? ""}`.trim()
    return [raw, `${extra} ${v[f.extra.key]}`].filter(Boolean).join(", ")
  }
  return raw
}

export function CompletedRow({
  f,
  values,
  onEdit,
}: {
  f: DppField
  values: DppValues
  onEdit: () => void
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-muted px-4 py-3">
      <CircleCheck className="size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1 text-sm">
        <p className="text-xs text-muted-foreground">{f.question}</p>
        <p className="truncate font-medium">{displayValue(f, values)}</p>
      </div>
      <button type="button" aria-label="Modifier" onClick={onEdit}>
        <Pencil className="size-4" />
      </button>
    </div>
  )
}

export function PendingRow({
  f,
  skipped,
  onAnswer,
}: {
  f: DppField
  skipped: boolean
  onAnswer: () => void
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-dashed bg-muted px-3 py-3 text-sm text-muted-foreground">
      <CircleSlash className="size-[18px] shrink-0" />
      <span className="flex-1">{f.pending ?? f.question}</span>
      {skipped && (
        <button
          type="button"
          className="text-foreground underline"
          onClick={onAnswer}
        >
          Répondre
        </button>
      )}
    </div>
  )
}

const chip =
  "inline-flex h-8 items-center gap-1.5 rounded-lg border bg-card px-3 text-sm font-medium transition-colors hover:bg-muted"

export function ActiveQuestion({
  f,
  values,
  missing,
  onSave,
  onSkip,
}: {
  f: DppField
  values: DppValues
  missing: boolean
  onSave: (patch: DppValues) => void
  onSkip: () => void
}) {
  const [draft, setDraft] = useState(values[f.key] ?? "")
  const [extra, setExtra] = useState(f.extra ? (values[f.extra.key] ?? "") : "")
  const [custom, setCustom] = useState("")
  const [file, setFile] = useState<{ name: string; url: string } | null>(
    values[f.key]
      ? { name: values[f.key], url: values[`${f.key}Url`] ?? "" }
      : null
  )
  const [error, setError] = useState("")
  const fileRef = useRef<HTMLInputElement>(null)

  const list = splitList(draft)
  const ready =
    f.type === "chips"
      ? list.length > 0 || !!extra.trim()
      : f.type === "upload"
        ? !!file
        : !!draft.trim()

  const submit = () => {
    if (!ready) return
    const patch: DppValues = { [f.key]: draft }
    if (f.extra) patch[f.extra.key] = extra
    if (f.type === "upload" && file) {
      patch[f.key] = file.name
      patch[`${f.key}Url`] = file.url
    }
    if (f.type === "composition") patch.compRows = ""
    if (f.key === "site") patch.country = countryOf(draft)?.name ?? ""
    onSave(patch)
  }

  const toggle = (opt: string) =>
    setDraft(
      (list.includes(opt)
        ? list.filter((o) => o !== opt)
        : [...list, opt]
      ).join(", ")
    )

  const pick = (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return
    if (f.accept && !f.accept.split(",").includes(file.type)) {
      setError("Format non pris en charge.")
      return
    }
    if (f.maxMb && file.size > f.maxMb * 1024 * 1024) {
      setError(`Fichier trop volumineux (${f.maxMb} Mo maximum).`)
      return
    }
    setError("")
    setFile({ name: file.name, url: URL.createObjectURL(file) })
  }

  const badge = f.badge && <VisibilityBadge badge={f.badge} tip={f.badgeTip} />
  const inlineBadge = f.type === "chips" || f.type === "choice"

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-foreground bg-card p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xl font-semibold">{f.question}</p>
          {inlineBadge && badge}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={onSkip}>
            Passer
          </Button>
          <Button
            className="rounded-full px-4"
            disabled={!ready}
            onClick={submit}
          >
            Valider
          </Button>
        </div>
      </div>

      {(f.type === undefined || f.type === "text") && (
        <Input
          autoFocus
          placeholder={f.placeholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
      )}

      {f.type === "composition" && (
        <Input
          autoFocus
          placeholder={f.placeholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
      )}

      {f.type === "choice" && (
        <div className="flex flex-wrap gap-2">
          {f.options?.map((o) => (
            <button
              key={o}
              type="button"
              aria-pressed={draft === o}
              onClick={() => setDraft(o)}
              className={cn(chip, draft === o && "bg-muted")}
            >
              {o}
            </button>
          ))}
        </div>
      )}

      {f.type === "chips" && (
        <>
          <div className="flex flex-wrap gap-2">
            {[
              ...(f.options ?? []),
              ...list.filter((l) => !f.options?.includes(l)),
            ].map((o) => (
              <button
                key={o}
                type="button"
                aria-pressed={list.includes(o)}
                onClick={() => toggle(o)}
                className={cn(chip, list.includes(o) && "bg-muted")}
              >
                {f.extra && list.includes(o) && <Check className="size-3.5" />}
                {o}
              </button>
            ))}
          </div>
          {f.custom && (
            <div className="flex flex-col gap-2 border-t pt-4">
              <label className="text-sm font-medium" htmlFor={`c-${f.key}`}>
                {f.custom.label}
              </label>
              <Input
                id={`c-${f.key}`}
                placeholder={f.custom.placeholder}
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && custom.trim()) {
                    e.preventDefault()
                    toggle(custom.trim())
                    setCustom("")
                  }
                }}
              />
            </div>
          )}
          {f.extra && (
            <div className="flex flex-col gap-2 border-t pt-4">
              <label className="text-sm font-medium" htmlFor={`x-${f.key}`}>
                {f.extra.label}
              </label>
              <Input
                id={`x-${f.key}`}
                placeholder={f.extra.placeholder}
                value={extra}
                onChange={(e) => setExtra(e.target.value)}
              />
            </div>
          )}
        </>
      )}

      {f.type === "pictos" && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {carePictos.map((p) => {
            const Icon = CARE_ICON[p.id as keyof typeof CARE_ICON]
            const on = list.includes(p.label)
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(p.label)}
                className={cn(
                  "flex h-[58px] flex-col items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors",
                  on
                    ? "border-foreground bg-foreground text-background"
                    : "bg-card text-muted-foreground hover:bg-muted"
                )}
              >
                <Icon className="size-4" />
                {p.label}
              </button>
            )
          })}
        </div>
      )}

      {f.type === "upload" && (
        <>
          <input
            ref={fileRef}
            type="file"
            hidden
            accept={f.accept}
            onChange={(e) => pick(e.target.files)}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              pick(e.dataTransfer.files)
            }}
            className="flex h-9 w-full items-center gap-2 rounded-lg border bg-card px-3 text-left text-sm shadow-xs hover:bg-muted"
          >
            <Upload className="size-4 text-muted-foreground" />
            <span className={cn(!file && "text-muted-foreground")}>
              {file?.name ?? f.placeholder}
            </span>
          </button>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </>
      )}

      {(missing ? (f.hintMissing ?? f.hint) : f.hint) && (
        <HintLine>{missing ? (f.hintMissing ?? f.hint) : f.hint}</HintLine>
      )}
      {!inlineBadge && badge}
    </div>
  )
}

// "Structuré automatiquement" : lignes de composition derivees du texte libre.
export function CompositionPanel({
  values,
  onChange,
}: {
  values: DppValues
  onChange: (patch: DppValues) => void
}) {
  const rows = readComposition(values)
  const [editing, setEditing] = useState<number | null>(null)
  const total = compTotal(rows)
  const set = (next: CompRow[]) => onChange({ compRows: JSON.stringify(next) })

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-4 rounded-lg bg-muted p-4">
        <p className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide uppercase">
          <Sparkles className="size-3.5" />
          Structuré automatiquement
        </p>
        {rows.map((r, i) => (
          <div key={i} className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sm">
              {editing === i && !r.name ? (
                <Input
                  autoFocus
                  className="h-8 max-w-48"
                  placeholder="Matière"
                  onChange={(e) =>
                    set(
                      rows.map((x, j) =>
                        j === i ? { ...x, name: e.target.value } : x
                      )
                    )
                  }
                />
              ) : (
                <span className="font-medium">{r.name}</span>
              )}
              {r.tag && (
                <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold">
                  {r.tag}
                </span>
              )}
              <span className="ml-auto flex items-center gap-2">
                {editing === i ? (
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    autoFocus
                    className="h-8 w-20"
                    value={r.pct}
                    onChange={(e) =>
                      set(
                        rows.map((x, j) =>
                          j === i ? { ...x, pct: Number(e.target.value) } : x
                        )
                      )
                    }
                    onBlur={() => setEditing(null)}
                    onKeyDown={(e) => e.key === "Enter" && setEditing(null)}
                  />
                ) : (
                  <span>{r.pct} %</span>
                )}
                <button
                  type="button"
                  aria-label={`Modifier ${r.name}`}
                  onClick={() => setEditing(i)}
                >
                  <Pencil className="size-3.5" />
                </button>
              </span>
            </div>
            <Progress value={r.pct} className="h-1.5 bg-neutral-300" />
          </div>
        ))}
        <div className="border-t pt-3">
          {total === 100 ? (
            <p className="flex items-center gap-2 text-sm text-green-600">
              <CircleCheck className="size-4" />
              Composition complète : 100 %
            </p>
          ) : (
            <p className="flex items-center gap-2 text-sm text-orange-700">
              <TriangleAlert className="size-4" />
              Composition incomplète : {total} %
            </p>
          )}
        </div>
      </div>
      <button
        type="button"
        className="flex items-center gap-2 self-start px-4 text-sm"
        onClick={() => {
          set([...rows, { name: "", pct: 0 }])
          setEditing(rows.length)
        }}
      >
        <Plus className="size-4" />
        Ajouter une matière manuellement
      </button>
    </div>
  )
}

const maskGtin = (g: string) => {
  const d = g.replace(/\D/g, "")
  return d.length > 10 ? `${d.slice(0, 7)}…${d.slice(-3)}` : g
}

type Item = {
  label: string
  value: ReactNode
  tone?: "good" | "warn" | "muted"
  wide?: boolean
}

function previewItems(
  s: DppSection,
  v: DppValues,
  flagged: Set<string>
): Item[] {
  const val = (k: string) => v[k]?.trim() || "-"
  const todo = (k: string): Item["value"] =>
    v[k]?.trim() ? v[k] : flagged.has(k) ? "À compléter" : "-"
  const tone = (k: string): Item["tone"] =>
    !v[k]?.trim() && flagged.has(k) ? "muted" : undefined
  const c = countryOf(v.site)
  switch (s.id) {
    case "product": {
      const n = splitList(v.colors).length
      return [
        { label: "Catégorie", value: val("category") },
        { label: "Taille", value: sizeRange(v.sizes) || "-" },
        { label: "Couleur", value: n ? `${n} coloris` : "-" },
        {
          label: "Descriptif produit",
          wide: true,
          value: v.description?.trim()
            ? v.description.length > 14
              ? `${v.description.slice(0, 14)}…`
              : v.description
            : "-",
        },
      ]
    }
    case "maker":
      return [
        { label: "Marque", value: val("brand") },
        {
          label: "Pays",
          value: c ? `${c.flag} ${c.name}`.trim() : "-",
        },
        { label: "Contact", value: val("contact"), wide: true },
      ]
    case "ids":
      return [
        { label: "SKU", value: todo("sku"), tone: tone("sku") },
        {
          label: "GTIN",
          value: v.gtin?.trim() ? maskGtin(v.gtin) : todo("gtin"),
          tone: tone("gtin"),
        },
        { label: "Lot", value: todo("lot"), tone: tone("lot"), wide: true },
      ]
    case "composition": {
      const total = compTotal(readComposition(v))
      return [
        { label: "Référence", value: val("sku") },
        {
          label: "Composition",
          value: total ? `${total} %` : "-",
          tone: total === 100 ? "good" : undefined,
        },
      ]
    }
    case "care": {
      const n = splitList(v.care).length
      return [
        {
          label: "Entretien",
          value: n ? `${n} consigne${n > 1 ? "s" : ""}` : "-",
        },
        { label: "Garantie", value: todo("warranty"), tone: tone("warranty") },
      ]
    }
    case "compliance": {
      const n = splitList(v.labels).length
      return [
        {
          label: "Certifications",
          value: n ? `${n} ajoutée${n > 1 ? "s" : ""}` : "-",
        },
        {
          label: "Conformité UE",
          value: v.eu?.trim() || "-",
          tone: v.eu === "Oui" ? "good" : undefined,
        },
      ]
    }
    default:
      return []
  }
}

export function PreviewCard({
  section,
  values,
  flagged,
}: {
  section: DppSection
  values: DppValues
  flagged: Set<string>
}) {
  const docs = readDocs(values)
  const noSds = !docs.some((d) => d.tag === TAG_SDS)
  const items = previewItems(section, values, flagged)
  const toneCls = {
    good: "text-green-600",
    warn: "text-orange-700",
    muted: "text-muted-foreground",
  }

  return (
    <div className="flex flex-col gap-3">
      <Card className="gap-4 p-3 shadow-xs">
        <div
          className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-muted"
          style={
            values.imageUrl
              ? undefined
              : {
                  backgroundImage:
                    "conic-gradient(#e5e5e5 25%, #fff 0 50%, #e5e5e5 0 75%, #fff 0)",
                  backgroundSize: "24px 24px",
                }
          }
        >
          {values.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={values.imageUrl}
              alt={values.name || "Produit"}
              className="size-full object-cover"
            />
          )}
        </div>
        <p className="text-xl font-semibold">
          {values.name || "Nouveau produit"}
        </p>
        {section.id === "docs" ? (
          <div className="flex flex-col gap-1 text-sm">
            <span className="text-muted-foreground">Documents Conformité</span>
            <span className="flex flex-wrap gap-x-3 font-medium">
              {docs.length} ajouté{docs.length > 1 ? "s" : ""}
              {noSds && (
                <span className="text-orange-700">
                  Fiche sécurité manquante
                </span>
              )}
            </span>
          </div>
        ) : (
          <dl className="grid grid-cols-2 gap-x-3 gap-y-4 text-sm">
            {items.map((it) => (
              <div key={it.label} className={cn(it.wide && "col-span-2")}>
                <dt className="text-muted-foreground">{it.label}</dt>
                <dd
                  className={cn(
                    "text-base font-medium",
                    it.tone && toneCls[it.tone]
                  )}
                >
                  {it.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </Card>
      <p className="flex gap-2 text-sm text-muted-foreground">
        <FileCheck className="mt-0.5 size-4 shrink-0" />
        Vos réponses sont enregistrées automatiquement à chaque étape.
      </p>
      {section.lockedNote && (
        <p className="flex gap-2 text-sm text-muted-foreground">
          <Lock className="mt-0.5 size-4 shrink-0" />
          Ces champs restent confidentiels et ne sont jamais affichés sur la
          page publique du DPP.
        </p>
      )}
    </div>
  )
}

// Etape 7 : depot de documents + fin de vie.
export function DocumentsStep({
  values,
  onChange,
}: {
  values: DppValues
  onChange: (next: DppValues) => void
}) {
  const docs = readDocs(values)
  const ref = useRef<HTMLInputElement>(null)
  const [error, setError] = useState("")

  const add = (files: FileList | null) => {
    if (!files) return
    const next = [...docs]
    setError("")
    for (const f of Array.from(files)) {
      if (!/pdf|jpeg|png/.test(f.type)) {
        setError(`${f.name} : format non pris en charge (PDF, JPG ou PNG).`)
        continue
      }
      if (f.size > 10 * 1024 * 1024) {
        setError(`${f.name} : 10 Mo maximum par fichier.`)
        continue
      }
      next.push({
        name: f.name,
        tag: classifyDoc(f.name),
        size: formatSize(f.size),
      })
    }
    onChange(withDocs(values, next))
  }

  const text = (key: string, label: string, ph: string) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`d-${key}`} className="text-sm font-medium">
        {label}
      </label>
      <Input
        id={`d-${key}`}
        placeholder={ph}
        value={values[key] ?? ""}
        onChange={(e) => onChange({ ...values, [key]: e.target.value })}
      />
    </div>
  )

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={ref}
        type="file"
        hidden
        multiple
        accept="application/pdf,image/jpeg,image/png"
        onChange={(e) => {
          add(e.target.files)
          e.target.value = ""
        }}
      />
      <button
        type="button"
        onClick={() => ref.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          add(e.dataTransfer.files)
        }}
        className="flex flex-col items-center gap-3 rounded-lg border border-dashed bg-muted px-4 py-12 text-sm hover:bg-muted/70"
      >
        <span className="flex size-9 items-center justify-center rounded-lg border bg-card">
          <Upload className="size-4" />
        </span>
        <span className="font-medium">
          Glissez vos fichiers ici ou cliquez pour parcourir
        </span>
        <span className="text-xs text-muted-foreground">
          PDF, JPG ou PNG, 10 Mo maximum par fichier
        </span>
      </button>
      {error && <p className="text-sm text-destructive">{error}</p>}

      {docs.map((d, i) => (
        <div
          key={`${d.name}-${i}`}
          className="flex items-center gap-3 rounded-lg border bg-card px-3 py-3 shadow-xs"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
            <FileText className="size-4" />
          </span>
          <div className="min-w-0 flex-1 text-sm">
            <p className="truncate font-medium">{d.name}</p>
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="rounded-full bg-secondary px-2 py-0.5 font-semibold text-secondary-foreground">
                {d.tag}
              </span>
              {d.size}
            </p>
          </div>
          <CircleCheck className="size-4 text-green-600" />
          <button
            type="button"
            aria-label={`Supprimer ${d.name}`}
            onClick={() =>
              onChange(
                withDocs(
                  values,
                  docs.filter((_, j) => j !== i)
                )
              )
            }
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}

      <label className="flex items-center gap-2 rounded-lg border border-dashed px-3 py-3 text-sm text-muted-foreground">
        <input
          type="checkbox"
          className="size-4"
          checked={values.noDeclaration === "1"}
          onChange={(e) =>
            onChange({ ...values, noDeclaration: e.target.checked ? "1" : "" })
          }
        />
        Aucune déclaration de conformité disponible pour ce produit
      </label>

      <div className="flex flex-col gap-4 rounded-lg border bg-card p-6 shadow-xs">
        <p className="text-xl font-semibold">Fin de vie du produit</p>
        {text(
          "disposal",
          "Instructions d’élimination",
          "Ex. À déposer en point de collecte textile"
        )}
        {text(
          "recycling",
          "Consignes de recyclage",
          "Ex. Filière de recyclage textile"
        )}
        {text(
          "endContact",
          "Contact pour l’élimination",
          "recyclage@marque.fr"
        )}
      </div>
    </div>
  )
}
