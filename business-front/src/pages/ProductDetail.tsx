import { useState } from "react"
import { Link, useParams } from "react-router"
import {
  ChevronRight,
  Copy,
  Download,
  Pencil,
  TriangleAlert,
} from "lucide-react"

import { FormField } from "@/components/app/form-field"
import { StatusBadge } from "@/components/app/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  dppSections,
  missingFields,
  sampleValues,
  type DppValues,
} from "@/data/dpp"

type Version = { n: number; date: string; note: string }

export default function ProductDetail() {
  const { id = "" } = useParams()
  const [values, setValues] = useState<DppValues>(sampleValues)
  const [draft, setDraft] = useState<DppValues>(values)
  const [editing, setEditing] = useState(false)
  const [note, setNote] = useState("")
  const [toast, setToast] = useState(false)
  const [versions, setVersions] = useState<Version[]>([
    { n: 1, date: "18 nov. 2026", note: "Création du passeport" },
  ])
  const [copied, setCopied] = useState(false)

  const url = `${import.meta.env.VITE_OPEN_FRONT_URL ?? "http://localhost:5173"}/passport/${encodeURIComponent(id)}`
  const nextVersion = versions.length + 1
  const incomplete = dppSections.filter((s) => missingFields(s, values).length)

  const save = () => {
    setValues(draft)
    setVersions((v) => [
      {
        n: v.length + 1,
        date: new Date().toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        note: note || "Mise à jour",
      },
      ...v,
    ])
    setNote("")
    setEditing(false)
    setToast(true)
    setTimeout(() => setToast(false), 4000)
  }

  return (
    <>
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link to="/products" className="hover:text-foreground">
          Produits
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">{values.name}</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-[-0.04em]">
              {values.name}
            </h1>
            <StatusBadge status={incomplete.length ? "En cours" : "Validé"} />
          </div>
          <p className="text-sm text-muted-foreground">
            Réf. {values.sku} · Version {versions.length} · Fabriqué en{" "}
            {values.country}
          </p>
        </div>
        {editing ? (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="lg"
              className="px-4"
              onClick={() => {
                setDraft(values)
                setEditing(false)
              }}
            >
              Annuler
            </Button>
            <Button size="lg" className="px-4" onClick={save}>
              Enregistrer la version {nextVersion}
            </Button>
          </div>
        ) : (
          <Button
            size="lg"
            className="px-4"
            onClick={() => {
              setDraft(values)
              setEditing(true)
            }}
          >
            <Pencil />
            Modifier
          </Button>
        )}
      </div>

      {toast && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          Version {versions.length} enregistrée. Le passeport public est à jour.
        </div>
      )}
      {editing && (
        <div className="flex gap-3 rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm text-orange-700">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">Mode édition</p>
            <p>
              Vos modifications créeront une nouvelle version du passeport. La
              version actuelle reste consultable dans l’historique.
            </p>
          </div>
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-4">
          {dppSections.map((s) => (
            <Card key={s.id} className="gap-0 py-0 shadow-xs">
              <CardHeader className="flex-row items-center justify-between px-6 pt-5 pb-4">
                <CardTitle className="text-lg font-semibold">
                  {s.title}
                </CardTitle>
                {s.audience && (
                  <span className="rounded-full border px-2 py-0.5 text-xs">
                    {s.audience}
                  </span>
                )}
              </CardHeader>
              <CardContent className="grid gap-4 px-6 pb-6 sm:grid-cols-2">
                {s.fields.map((f) =>
                  editing ? (
                    <FormField
                      key={f.key}
                      label={f.label}
                      htmlFor={`e-${f.key}`}
                      className={f.multiline ? "sm:col-span-2" : undefined}
                    >
                      {f.multiline ? (
                        <Textarea
                          id={`e-${f.key}`}
                          value={draft[f.key] ?? ""}
                          onChange={(e) =>
                            setDraft({ ...draft, [f.key]: e.target.value })
                          }
                        />
                      ) : (
                        <Input
                          id={`e-${f.key}`}
                          value={draft[f.key] ?? ""}
                          onChange={(e) =>
                            setDraft({ ...draft, [f.key]: e.target.value })
                          }
                        />
                      )}
                    </FormField>
                  ) : (
                    <div
                      key={f.key}
                      className={
                        f.multiline
                          ? "flex flex-col gap-1 sm:col-span-2"
                          : "flex flex-col gap-1"
                      }
                    >
                      <span className="text-sm text-muted-foreground">
                        {f.label}
                      </span>
                      <span className="font-medium">
                        {values[f.key] || "—"}
                      </span>
                    </div>
                  )
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <aside className="flex flex-col gap-4">
          <Card className="gap-4 p-6 shadow-xs">
            <CardTitle className="text-lg font-semibold">
              Passeport numérique
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Partagez ce QR code ou ce lien pour donner accès au passeport.
            </p>
            <div
              className="mx-auto grid size-[200px] grid-cols-[repeat(21,1fr)] gap-px rounded-lg border bg-white p-2"
              aria-label="QR code"
            >
              {Array.from({ length: 441 }, (_, i) => (
                <span
                  key={i}
                  className={
                    (i * 7 + (i % 21) * 3 + Math.floor(i / 21)) % 3 === 0
                      ? "bg-black"
                      : "bg-white"
                  }
                />
              ))}
            </div>
            <div className="flex h-10 items-center gap-2 rounded-lg border px-3 text-sm">
              <span className="min-w-0 flex-1 truncate">{url}</span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Copier le lien"
                onClick={() => {
                  void navigator.clipboard?.writeText(url)
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1500)
                }}
              >
                <Copy />
              </Button>
            </div>
            {copied && <p className="text-xs text-green-700">Lien copié</p>}
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="lg">
                <Download />
                PNG
              </Button>
              <Button variant="outline" size="lg">
                <Download />
                SVG
              </Button>
            </div>
          </Card>
          <Card className="gap-3 p-6 shadow-xs">
            <CardTitle className="text-lg font-semibold">Résumé</CardTitle>
            {[
              ["Version", String(versions.length)],
              ["Catégorie", values.category],
              ["Pays", values.country],
              ["GTIN", values.gtin],
              ["Informations manquantes", String(incomplete.length)],
            ].map(([l, v]) => (
              <div key={l} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{l}</span>
                <span className="font-medium">{v}</span>
              </div>
            ))}
          </Card>
        </aside>
      </div>

      {editing && (
        <Card className="gap-0 py-0 shadow-xs">
          <CardHeader className="px-6 pt-5 pb-4">
            <CardTitle className="text-lg font-semibold">
              Note de version
            </CardTitle>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <FormField label="Modifications apportées" htmlFor="note">
              <Textarea
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Décrivez ce qui a changé"
              />
            </FormField>
          </CardContent>
        </Card>
      )}

      <Card className="gap-0 py-0 shadow-xs">
        <CardHeader className="px-6 pt-5 pb-4">
          <CardTitle className="text-lg font-semibold">Versions</CardTitle>
        </CardHeader>
        <CardContent className="px-6 pb-6">
          {versions.map((v) => (
            <div
              key={v.n}
              className="flex items-center gap-4 border-t py-2 text-sm"
            >
              <span className="w-24 font-medium">Version {v.n}</span>
              <span className="w-28 text-muted-foreground">{v.date}</span>
              <span className="flex-1">{v.note}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  )
}
