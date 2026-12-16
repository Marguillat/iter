"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  Info,
  Lock,
  Pencil,
  TriangleAlert,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  dppSections,
  missingFields,
  sampleValues,
  type DppValues,
} from "@/data/dpp"
import { cn } from "@/lib/utils"

const REVIEW = dppSections.length

// "?resume=1" reprend un brouillon pre-rempli (variante "Resume" de la maquette).
export default function ProductNew() {
  const router = useRouter()
  const resume = useSearchParams().has("resume")
  const [values, setValues] = useState<DppValues>(() =>
    resume ? { ...sampleValues, lot: "", warranty: "", sds: "" } : {}
  )
  const [step, setStep] = useState(0)
  const [editing, setEditing] = useState<string | null>(null)
  const [draftValue, setDraftValue] = useState("")
  const [skipped, setSkipped] = useState<Set<string>>(new Set())

  const incompleteSteps = dppSections.filter(
    (s) => missingFields(s, values).length > 0
  )
  const inReview = step === REVIEW
  const section = dppSections[Math.min(step, REVIEW - 1)]
  const name = values.name || "Nouveau produit"

  const save = (key: string, v: string) => {
    setValues((o) => ({ ...o, [key]: v }))
    setEditing(null)
  }

  const firstOpen = section.fields.find(
    (f) => !values[f.key]?.trim() && !skipped.has(f.key)
  )
  const activeKey = editing ?? firstOpen?.key ?? null

  return (
    <div className="-m-4 flex flex-1 flex-col sm:-m-8">
      <nav className="flex gap-1 overflow-x-auto border-b px-4 py-4 text-sm sm:px-8">
        {[...dppSections.map((s) => s.step), "Vérification"].map((label, i) => {
          const done = i < step
          const warn =
            i < REVIEW &&
            missingFields(dppSections[i], values).length > 0 &&
            i < step
          return (
            <button
              key={label}
              type="button"
              onClick={() => setStep(i)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-md px-2 py-1 font-medium",
                i > step && "text-muted-foreground"
              )}
            >
              <span
                className={cn(
                  "flex size-4 items-center justify-center rounded-full text-[10px]",
                  done || i === step
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                )}
              >
                {done ? <Check className="size-3" /> : i + 1}
              </span>
              {label}
              {warn && <TriangleAlert className="size-3.5 text-orange-500" />}
              {i < REVIEW && (
                <span className="ml-1 text-muted-foreground">›</span>
              )}
            </button>
          )
        })}
      </nav>

      <div className="flex flex-col gap-4 p-4 sm:p-8">
        {resume && incompleteSteps.length > 0 && !inReview && (
          <div className="rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm text-orange-700">
            <p className="font-medium">Reprise de votre brouillon : {name}</p>
            <p>
              {incompleteSteps.length} étape
              {incompleteSteps.length > 1 && "s"} contiennent des informations
              manquantes : {incompleteSteps.map((s) => s.title).join(", ")}.
            </p>
          </div>
        )}

        {inReview ? (
          <Card className="items-center gap-6 px-6 py-10 shadow-xs">
            <CircleCheck className="size-6" />
            <div className="text-center">
              <h1 className="text-2xl font-semibold tracking-[-0.04em]">
                {incompleteSteps.length
                  ? "Votre DPP est presque prêt"
                  : "Votre DPP est prêt"}
              </h1>
              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                Vérifiez les informations ci-dessous avant de générer le
                passeport officiel de votre produit.
              </p>
            </div>
            <ul className="w-full max-w-[640px] divide-y rounded-lg border">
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
                      <TriangleAlert className="size-4 text-orange-500" />
                    ) : (
                      <CircleCheck className="size-4 text-green-600" />
                    )}
                    <div className="flex-1 text-sm">
                      <p className="font-medium">{s.title}</p>
                      <p
                        className={cn(
                          "text-xs",
                          miss.length
                            ? "text-orange-700"
                            : "text-muted-foreground"
                        )}
                      >
                        {miss.length
                          ? `${miss.map((f) => f.label).join(", ")} manquant(e)`
                          : `${s.fields.filter((f) => values[f.key]).length} informations renseignées`}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="text-xs text-muted-foreground hover:text-foreground"
                      onClick={() => setStep(i)}
                    >
                      {miss.length ? "Ajouter" : "Modifier"}
                    </button>
                  </li>
                )
              })}
            </ul>
            {incompleteSteps.length > 0 && (
              <div className="w-full max-w-[640px] rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-xs text-orange-700">
                <p className="font-medium">Étape incomplète</p>
                <p>
                  Complétez les informations manquantes pour pouvoir générer
                  votre DPP.
                </p>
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
          <Card className="gap-4 p-6 shadow-xs">
            <div className="flex items-center gap-2 text-xs tracking-wide text-muted-foreground uppercase">
              {section.title}
              {section.audience && (
                <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 normal-case">
                  <Lock className="size-3" />
                  {section.audience}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-semibold tracking-[-0.04em]">
              {section.heading}
            </h1>
            <p className="text-sm text-muted-foreground">{section.intro}</p>

            <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
              <div className="flex flex-col gap-3">
                {section.fields.map((f) => {
                  const value = values[f.key] ?? ""
                  const active = activeKey === f.key
                  if (active) {
                    return (
                      <div
                        key={f.key}
                        className="flex flex-col gap-3 rounded-lg border-2 border-foreground p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-lg font-semibold">{f.question}</p>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              onClick={() => {
                                setSkipped((s) => new Set(s).add(f.key))
                                setEditing(null)
                              }}
                            >
                              Passer
                            </Button>
                            <Button
                              className="rounded-full px-4"
                              disabled={!draftValue.trim() && !value}
                              onClick={() => save(f.key, draftValue || value)}
                            >
                              Valider
                            </Button>
                          </div>
                        </div>
                        {f.multiline ? (
                          <Textarea
                            autoFocus
                            placeholder={f.placeholder}
                            defaultValue={value}
                            onChange={(e) => setDraftValue(e.target.value)}
                          />
                        ) : (
                          <Input
                            autoFocus
                            placeholder={f.placeholder}
                            defaultValue={value}
                            onChange={(e) => setDraftValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && (draftValue || value))
                                save(f.key, draftValue || value)
                            }}
                          />
                        )}
                        {f.hint && (
                          <p className="flex gap-2 text-xs text-muted-foreground">
                            <Info className="mt-0.5 size-3.5 shrink-0" />
                            {f.hint}
                          </p>
                        )}
                      </div>
                    )
                  }
                  if (value) {
                    return (
                      <div
                        key={f.key}
                        className="flex items-center gap-3 rounded-lg bg-muted px-4 py-3"
                      >
                        <CircleCheck className="size-4 text-muted-foreground" />
                        <div className="flex-1 text-sm">
                          <p className="text-xs text-muted-foreground">
                            {f.question}
                          </p>
                          <p className="font-medium">{value}</p>
                        </div>
                        <button
                          type="button"
                          aria-label="Modifier"
                          onClick={() => {
                            setDraftValue(value)
                            setEditing(f.key)
                          }}
                        >
                          <Pencil className="size-4" />
                        </button>
                      </div>
                    )
                  }
                  return (
                    <div
                      key={f.key}
                      className="flex items-center justify-between rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground"
                    >
                      {f.question}
                      <button
                        type="button"
                        className="text-foreground underline"
                        onClick={() => {
                          setSkipped((s) => {
                            const n = new Set(s)
                            n.delete(f.key)
                            return n
                          })
                          setDraftValue("")
                          setEditing(f.key)
                        }}
                      >
                        Répondre
                      </button>
                    </div>
                  )
                })}
              </div>

              <aside className="flex flex-col gap-3">
                <div className="rounded-lg border p-4">
                  <div className="mb-3 flex aspect-[4/3] items-center justify-center rounded-lg bg-muted text-5xl">
                    👕
                  </div>
                  <p className="text-lg font-semibold">{name}</p>
                  <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-xs text-muted-foreground">SKU</dt>
                      <dd className="font-medium">
                        {values.sku || "À compléter"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">GTIN</dt>
                      <dd className="font-medium">
                        {values.gtin || "À compléter"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Lot</dt>
                      <dd
                        className={cn(!values.lot && "text-muted-foreground")}
                      >
                        {values.lot || "À compléter"}
                      </dd>
                    </div>
                  </dl>
                </div>
                <p className="text-xs text-muted-foreground">
                  Vos réponses sont enregistrées automatiquement à chaque étape.
                </p>
                {section.audience && (
                  <p className="text-xs text-muted-foreground">
                    Ces champs restent confidentiels et ne sont jamais affichés
                    sur la page publique du DPP.
                  </p>
                )}
              </aside>
            </div>

            <div className="flex items-center justify-between pt-2">
              {step === 0 ? (
                <Button
                  variant="ghost"
                  nativeButton={false}
                  render={<Link href="/products" />}
                >
                  <ArrowLeft />
                  Annuler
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
                onClick={() => setStep(step + 1)}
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
