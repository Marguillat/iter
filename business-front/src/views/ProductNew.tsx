"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  FileCheck,
  TriangleAlert,
} from "lucide-react"

import {
  ActiveQuestion,
  CompletedRow,
  CompositionPanel,
  DocumentsStep,
  isFilled,
  PendingRow,
  PreviewCard,
  VisibilityBadge,
} from "@/components/app/dpp-question"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  compTotal,
  dppSections,
  missingFields,
  readComposition,
  readDocs,
  resumeValues,
  splitList,
  type DppSection,
  type DppValues,
} from "@/data/dpp"
import { cn } from "@/lib/utils"

const REVIEW = dppSections.length

const plural = (n: number, w: string) => `${n} ${w}${n > 1 ? "s" : ""}`
const list = (a: string[]) =>
  a.length > 1 ? `${a.slice(0, -1).join(", ")} et ${a[a.length - 1]}` : a[0]
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// Ligne de detail du recapitulatif (etape "Vérification").
function summary(s: DppSection, v: DppValues) {
  switch (s.id) {
    case "product": {
      const parts = [
        v.name && "nom",
        v.category && "catégorie",
        splitList(v.sizes).length &&
          plural(splitList(v.sizes).length, "taille"),
        splitList(v.colors).length && `${splitList(v.colors).length} coloris`,
        v.description && "descriptif",
      ].filter(Boolean) as string[]
      return parts.length
        ? `${cap(list(parts))} complété${parts.length > 1 ? "s" : ""}`
        : "Aucune information renseignée"
    }
    case "maker":
      return [v.brand, v.site].filter(Boolean).join(", ")
    case "ids": {
      const parts = [
        v.gtin && "GTIN",
        v.sku && "SKU",
        v.lot && "numéro de lot",
      ].filter(Boolean) as string[]
      return parts.length
        ? `${list(parts)} renseigné${parts.length > 1 ? "s" : ""}`
        : ""
    }
    case "composition": {
      const rows = readComposition(v)
      const n = v.compRows
        ? rows.length
        : (v.materials?.match(/\d+(?:[.,]\d+)?\s*%/g) ?? []).length
      return [
        `${plural(n, "matière")} renseignée${n > 1 ? "s" : ""}`,
        `${compTotal(rows)} %`,
        v.reach === "Conforme" && "conforme REACH",
      ]
        .filter(Boolean)
        .join(", ")
    }
    case "care": {
      const n = splitList(v.care).length
      return [
        n && `${plural(n, "consigne")} d’entretien`,
        v.warranty && `garantie ${v.warranty}`,
      ]
        .filter(Boolean)
        .join(", ")
    }
    case "compliance":
      return [
        v.labels,
        v.azo === "Oui" && "sans colorants azoïques",
        v.eu === "Oui" && "conforme à la réglementation UE",
      ]
        .filter(Boolean)
        .join(", ")
    default: {
      const n = readDocs(v).length
      return [
        `${plural(n, "document")} ajouté${n > 1 ? "s" : ""}`,
        (v.disposal || v.recycling || v.endContact) &&
          "consignes de fin de vie renseignées",
      ]
        .filter(Boolean)
        .join(", ")
    }
  }
}

const feminine = /^(Fiche|Catégorie|Marque|Période|Matières|Consignes)/
const missingText = (labels: string[]) =>
  labels.length === 1
    ? `${labels[0]} ${feminine.test(labels[0]) ? "manquante" : "manquant"}`
    : `${labels.join(", ")} manquants`

// "?resume=1" reprend un brouillon pre-rempli (variante "Resume" de la maquette).
export default function ProductNew() {
  const router = useRouter()
  const resume = useSearchParams()?.has("resume") ?? false
  const [values, setValues] = useState<DppValues>(() =>
    resume ? resumeValues() : {}
  )
  const [step, setStep] = useState(() => {
    if (!resume) return 0
    const first = dppSections.findIndex(
      (s) => missingFields(s, resumeValues()).length
    )
    return Math.max(first, 0)
  })
  const [editing, setEditing] = useState<string | null>(null)
  const [skipped, setSkipped] = useState<Set<string>>(new Set())

  const patch = (p: DppValues) => setValues((o) => ({ ...o, ...p }))

  const incompleteSteps = dppSections.filter(
    (s) =>
      missingFields(s, values).length > 0 ||
      s.fields.some((f) => skipped.has(f.key) && f.required)
  )
  const inReview = step === REVIEW
  const section = dppSections[Math.min(step, REVIEW - 1)]
  const name = values.name || "Nouveau produit"

  // Champs requis a signaler "A compléter" dans l'apercu (reprise / question passee).
  const flagged = new Set<string>(
    dppSections.flatMap((s) =>
      s.fields
        .filter(
          (f) =>
            f.required &&
            !values[f.key]?.trim() &&
            (resume || skipped.has(f.key))
        )
        .map((f) => f.key)
    )
  )

  const fields = section.fields.filter(
    (f) => f.wizard !== false && (!f.showIf || f.showIf(values))
  )
  const firstOpen = fields.find(
    (f) => !isFilled(f, values) && !skipped.has(f.key)
  )
  const activeKey = editing ?? firstOpen?.key ?? null

  const save = (p: DppValues) => {
    patch(p)
    setEditing(null)
  }

  const warn = (i: number) =>
    i < REVIEW &&
    (i < step || resume) &&
    i !== REVIEW &&
    incompleteSteps.includes(dppSections[i])

  const resumeText = incompleteSteps.map((s) => {
    const miss = missingFields(s, values).map((f) => f.label.toLowerCase())
    return miss.length ? `${s.step} (${miss.join(", ")})` : s.step
  })

  return (
    <div className="-m-4 flex flex-1 flex-col sm:-m-8">
      <nav className="flex items-center gap-2 overflow-x-auto border-b px-4 py-4 text-sm sm:px-8">
        {[...dppSections.map((s) => s.step), "Vérification"].map((label, i) => {
          const done = i < step
          return (
            <div key={label} className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setStep(i)}
                className={cn(
                  "flex items-center gap-1.5 font-medium",
                  i > step && "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full border text-xs",
                    done || i === step
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-background"
                  )}
                >
                  {done ? <Check className="size-3" /> : i + 1}
                </span>
                {label}
                {warn(i) && (
                  <TriangleAlert
                    className="size-3.5 text-orange-500"
                    aria-label="Informations manquantes"
                  />
                )}
              </button>
              {i < REVIEW && <span className="text-muted-foreground">›</span>}
            </div>
          )
        })}
      </nav>

      <div className="flex flex-col gap-4 p-4 sm:p-8">
        {resume && incompleteSteps.length > 0 && !inReview && (
          <div className="rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm text-orange-700">
            <p className="flex items-center gap-2 font-medium">
              <TriangleAlert className="size-4" />
              Reprise de votre brouillon : {name}
            </p>
            <p className="pl-6">
              {incompleteSteps.length} étape
              {incompleteSteps.length > 1 && "s"} contiennent des informations
              manquantes : {list(resumeText)}. Vous reprenez à la première
              d’entre elles.
            </p>
          </div>
        )}

        {inReview ? (
          <Card className="items-center gap-6 px-6 py-6 shadow-xs">
            <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
              <FileCheck className="size-4" />
            </span>
            <div className="text-center">
              <h1 className="text-2xl font-semibold tracking-[-0.04em]">
                {incompleteSteps.length
                  ? "Votre DPP est presque prêt"
                  : "Votre DPP est prêt"}
              </h1>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                Vérifiez les informations ci-dessous avant de générer le
                passeport officiel de votre produit.
              </p>
            </div>
            <ul className="w-full max-w-[640px] divide-y overflow-hidden rounded-lg border">
              {dppSections.map((s, i) => {
                const miss = missingFields(s, values)
                return (
                  <li
                    key={s.id}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3",
                      miss.length && "bg-yellow-50"
                    )}
                  >
                    {miss.length ? (
                      <TriangleAlert className="size-4 text-orange-700" />
                    ) : (
                      <CircleCheck className="size-4 text-green-600" />
                    )}
                    <div className="flex-1 text-sm">
                      <p
                        className={cn(
                          "font-medium",
                          miss.length && "text-orange-700"
                        )}
                      >
                        {s.title}
                      </p>
                      <p
                        className={cn(
                          "text-xs",
                          miss.length
                            ? "text-orange-700"
                            : "text-muted-foreground"
                        )}
                      >
                        {miss.length
                          ? missingText(miss.map((f) => f.label))
                          : summary(s, values)}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={cn(
                        "text-sm font-medium",
                        miss.length && "text-orange-700"
                      )}
                      onClick={() => setStep(i)}
                    >
                      {miss.length ? "Ajouter" : "Modifier"}
                    </button>
                  </li>
                )
              })}
            </ul>
            {incompleteSteps.length > 0 && (
              <div className="flex w-full max-w-[640px] gap-3 rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-xs text-orange-700">
                <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
                <div>
                  <p className="font-medium">Étape incomplète</p>
                  <p>
                    Complétez les informations manquantes (
                    {incompleteSteps
                      .flatMap((s) => missingFields(s, values))
                      .map((f) => f.label.toLowerCase())
                      .join(", ")}
                    ) dans l’étape {list(incompleteSteps.map((s) => s.title))}{" "}
                    pour pouvoir générer votre DPP.
                  </p>
                </div>
              </div>
            )}
            <div className="flex w-full max-w-[640px] justify-between">
              <Button variant="ghost" onClick={() => setStep(REVIEW - 1)}>
                <ArrowLeft />
                Retour
              </Button>
              <Button
                size="lg"
                className="px-4"
                disabled={incompleteSteps.length > 0}
                onClick={() => router.push("/products?created=1")}
              >
                Générer mon DPP
                <ArrowRight />
              </Button>
            </div>
          </Card>
        ) : (
          <Card className="gap-6 p-6 shadow-xs">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground uppercase">
                {section.eyebrow}
                {section.badge && (
                  <VisibilityBadge
                    badge={section.badge}
                    tip={section.badgeTip}
                  />
                )}
              </div>
              <h1 className="text-2xl font-semibold tracking-[-0.04em]">
                {section.heading}
              </h1>
              <p className="text-muted-foreground">{section.intro}</p>
            </div>

            <div className="grid gap-3 lg:grid-cols-[1fr_297px]">
              <div className="flex flex-col gap-3">
                {section.id === "docs" ? (
                  <DocumentsStep values={values} onChange={setValues} />
                ) : (
                  fields.map((f) => {
                    if (activeKey === f.key)
                      return (
                        <ActiveQuestion
                          key={`${f.key}-${editing ?? "new"}`}
                          f={f}
                          values={values}
                          missing={
                            resume && !!f.required && !values[f.key]?.trim()
                          }
                          onSave={save}
                          onSkip={() => {
                            setSkipped((s) => new Set(s).add(f.key))
                            setEditing(null)
                          }}
                        />
                      )
                    if (isFilled(f, values))
                      return (
                        <div key={f.key} className="flex flex-col gap-3">
                          <CompletedRow
                            f={f}
                            values={values}
                            onEdit={() => setEditing(f.key)}
                          />
                          {f.type === "composition" && (
                            <CompositionPanel
                              values={values}
                              onChange={patch}
                            />
                          )}
                        </div>
                      )
                    return (
                      <PendingRow
                        key={f.key}
                        f={f}
                        skipped={skipped.has(f.key)}
                        onAnswer={() => {
                          setSkipped((s) => {
                            const n = new Set(s)
                            n.delete(f.key)
                            return n
                          })
                          setEditing(f.key)
                        }}
                      />
                    )
                  })
                )}
              </div>

              <aside>
                <PreviewCard
                  section={section}
                  values={values}
                  flagged={flagged}
                />
              </aside>
            </div>

            <div className="flex items-center justify-between">
              {step === 0 ? (
                <Button
                  variant="ghost"
                  nativeButton={false}
                  render={<Link href="/products" />}
                >
                  <ArrowLeft />
                  Retour
                </Button>
              ) : (
                <Button variant="ghost" onClick={() => setStep(step - 1)}>
                  <ArrowLeft />
                  Retour
                </Button>
              )}
              <Button
                size="lg"
                className="px-4"
                onClick={() => {
                  setEditing(null)
                  setStep(step + 1)
                }}
              >
                Continuer
                <ArrowRight />
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
