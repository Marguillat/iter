"use client"

import { useState } from "react"
import { Eye } from "lucide-react"

import { FormField, SwitchRow } from "@/components/app/form-field"
import { PageHeader } from "@/components/app/page-header"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Dialog } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { mockUser } from "@/data/mock"
import { cn } from "@/lib/utils"

function SettingsCard({
  title,
  description,
  footer,
  children,
  padded = true,
}: {
  title: string
  description: string
  footer?: React.ReactNode
  children: React.ReactNode
  padded?: boolean
}) {
  return (
    <Card className="gap-0 py-0 shadow-xs">
      <CardHeader className="gap-1.5 px-6 pt-6">
        <CardTitle className="text-xl leading-6 font-semibold">
          {title}
        </CardTitle>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent
        className={cn("flex flex-col gap-4", padded ? "p-6" : "px-6 py-2")}
      >
        {children}
      </CardContent>
      {footer && (
        <CardFooter className="justify-end gap-2 border-t px-6 py-4">
          {footer}
        </CardFooter>
      )}
    </Card>
  )
}

function ProfileTab() {
  return (
    <SettingsCard
      title="Profil"
      description="Vos informations personnelles."
      footer={
        <Button size="lg" className="px-4">
          Enregistrer
        </Button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Prénom" htmlFor="p-first">
          <Input id="p-first" defaultValue="John" />
        </FormField>
        <FormField label="Nom" htmlFor="p-last">
          <Input id="p-last" defaultValue="DOE" />
        </FormField>
      </div>
      <FormField label="E-mail" htmlFor="p-mail">
        <Input id="p-mail" type="email" defaultValue={mockUser.email} />
      </FormField>
    </SettingsCard>
  )
}

function CompanyTab() {
  const [primary, setPrimary] = useState("#415954")
  const [accent, setAccent] = useState("#8A9A5B")
  const [radius, setRadius] = useState<"Aucun" | "Moyen" | "Arrondi">("Moyen")
  const [showLogo, setShowLogo] = useState(true)
  const [badge, setBadge] = useState(true)
  const [preview, setPreview] = useState(false)

  return (
    <>
      <SettingsCard
        title="Entreprise"
        description="Ces informations apparaissent sur les passeports numériques de vos produits."
        footer={
          <Button size="lg" className="px-4">
            Enregistrer
          </Button>
        }
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center rounded-[10px] border bg-white px-3 py-2 text-sm font-semibold">
            FAGUO
          </div>
          <Button variant="outline" size="lg" className="px-4">
            Importer un logo
          </Button>
          <span className="text-sm text-muted-foreground">
            PNG ou SVG, 1 Mo max.
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Nom de la marque" htmlFor="c-brand">
            <Input id="c-brand" defaultValue="FAGUO" />
          </FormField>
          <FormField label="Raison sociale" htmlFor="c-legal">
            <Input id="c-legal" defaultValue="FAGUO SAS" />
          </FormField>
          <FormField label="SIRET" htmlFor="c-siret">
            <Input id="c-siret" defaultValue="912 345 678 00012" />
          </FormField>
          <FormField label="Numéro de TVA" htmlFor="c-vat">
            <Input id="c-vat" defaultValue="FR12 912345678" />
          </FormField>
        </div>
        <FormField label="Adresse du siège" htmlFor="c-addr">
          <Input id="c-addr" defaultValue="44000 Nantes, France" />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Pays du siège" htmlFor="c-country">
            <NativeSelect id="c-country" defaultValue="France">
              <option>France</option>
              <option>Portugal</option>
              <option>Italie</option>
              <option>Espagne</option>
            </NativeSelect>
          </FormField>
          <FormField label="Site web" htmlFor="c-web">
            <Input id="c-web" defaultValue="www.faguo-store.com" />
          </FormField>
        </div>
      </SettingsCard>

      <SettingsCard
        title="Personnalisation du passeport"
        description="Adaptez les couleurs et l’apparence de vos passeports numériques à votre identité de marque."
        footer={
          <>
            <Button
              variant="outline"
              size="lg"
              className="mr-auto px-4"
              onClick={() => setPreview(true)}
            >
              <Eye />
              Prévisualiser le passeport
            </Button>
            <Button size="lg" className="px-4">
              Enregistrer
            </Button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              [
                "Couleur principale",
                primary,
                setPrimary,
                "En-tête, boutons et liens.",
              ],
              [
                "Couleur d’accent",
                accent,
                setAccent,
                "Badges et éléments mis en avant.",
              ],
            ] as const
          ).map(([label, value, set, hint]) => (
            <FormField key={label} label={label} hint={hint}>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={value}
                  onChange={(e) => set(e.target.value)}
                  aria-label={label}
                  className="size-9 shrink-0 cursor-pointer rounded-[10px] border bg-transparent p-0"
                />
                <Input value={value} onChange={(e) => set(e.target.value)} />
              </div>
            </FormField>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Police" htmlFor="s-font">
            <NativeSelect id="s-font" defaultValue="Geist (par défaut)">
              <option>Geist (par défaut)</option>
              <option>Inter</option>
              <option>Georgia</option>
            </NativeSelect>
          </FormField>
          <FormField label="Arrondi des coins">
            <div className="flex">
              {(["Aucun", "Moyen", "Arrondi"] as const).map((r, i) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRadius(r)}
                  className={cn(
                    "min-h-9 border px-2 text-sm font-medium",
                    i === 0 && "rounded-l-lg",
                    i === 2 && "rounded-r-lg",
                    radius === r && "bg-black/5"
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          </FormField>
        </div>
        <div>
          <SwitchRow
            label="Afficher le logo"
            description="Votre logo apparaît en haut de chaque passeport."
          >
            <Switch checked={showLogo} onCheckedChange={setShowLogo} />
          </SwitchRow>
          <SwitchRow
            label="Badge « Conforme ESPR »"
            description="Affiche un badge de conformité en en-tête du passeport."
            last
          >
            <Switch checked={badge} onCheckedChange={setBadge} />
          </SwitchRow>
        </div>
        <PassportPreview
          primary={primary}
          accent={accent}
          radius={radius}
          showLogo={showLogo}
          badge={badge}
        />
      </SettingsCard>

      <Dialog
        open={preview}
        onOpenChange={setPreview}
        title="Aperçu du passeport"
        description="Rendu du passeport public avec votre personnalisation."
      >
        <PassportPreview
          primary={primary}
          accent={accent}
          radius={radius}
          showLogo={showLogo}
          badge={badge}
        />
      </Dialog>

      <SettingsCard
        title="Identifiants de traçabilité"
        description="Utilisés pour les données réservées aux distributeurs et aux autorités."
        footer={
          <Button size="lg" className="px-4">
            Enregistrer
          </Button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="GLN" htmlFor="t-gln">
            <Input id="t-gln" defaultValue="3 700123 000017" />
          </FormField>
          <FormField label="Préfixe entreprise GS1" htmlFor="t-gs1">
            <Input id="t-gs1" defaultValue="3700123" />
          </FormField>
        </div>
      </SettingsCard>
    </>
  )
}

function PassportPreview({
  primary,
  accent,
  radius,
  showLogo,
  badge,
}: {
  primary: string
  accent: string
  radius: "Aucun" | "Moyen" | "Arrondi"
  showLogo: boolean
  badge: boolean
}) {
  const r = { Aucun: "0px", Moyen: "10px", Arrondi: "20px" }[radius]
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">Aperçu en direct</p>
      <div
        className="overflow-hidden border bg-card"
        style={{ borderRadius: r }}
      >
        <div
          className="flex items-center gap-3 px-5 py-4"
          style={{ background: primary }}
        >
          {showLogo && (
            <span className="rounded-lg bg-white px-2 py-1.5 text-xs font-semibold">
              FAGUO
            </span>
          )}
          <p className="flex-1 text-xs text-white/70">
            Passeport numérique produit
          </p>
          {badge && (
            <span
              className="rounded-full px-2 py-0.5 text-xs font-medium"
              style={{ background: accent, color: "#171f1c" }}
            >
              Conforme ESPR
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 px-5 py-3">
          <div className="flex-1">
            <p className="text-sm font-medium">T-shirt Lugny, vert chiné</p>
            <p className="text-xs text-muted-foreground">
              Réf. S26TS0108 · Fabriqué au Portugal
            </p>
          </div>
          <p className="text-xs font-medium" style={{ color: primary }}>
            Voir le détail →
          </p>
        </div>
      </div>
    </div>
  )
}

function NotificationsTab() {
  const [state, setState] = useState([true, true, true, false, false])
  const items = [
    ["DPP publiés", "Recevoir un e-mail lorsqu'un passeport est publié."],
    [
      "Produits incomplets",
      "Être alerté lorsqu'un produit n'a pas toutes les informations requises.",
    ],
    [
      "Documents manquants",
      "Être alerté lorsqu'un justificatif réglementaire est manquant.",
    ],
    [
      "Réponses des fournisseurs",
      "Être notifié lorsqu'un fournisseur répond à une relance.",
    ],
    [
      "Actualités réglementaires",
      "Recevoir les évolutions de la réglementation européenne sur le DPP.",
    ],
  ]
  return (
    <SettingsCard
      padded={false}
      title="Notifications par e-mail"
      description="Choisissez les e-mails que vous souhaitez recevoir."
      footer={
        <Button size="lg" className="px-4">
          Enregistrer
        </Button>
      }
    >
      {items.map(([label, desc], i) => (
        <SwitchRow
          key={label}
          label={label}
          description={desc}
          last={i === items.length - 1}
        >
          <Switch
            checked={state[i]}
            onCheckedChange={(v) =>
              setState((s) => s.map((x, j) => (j === i ? v : x)))
            }
          />
        </SwitchRow>
      ))}
    </SettingsCard>
  )
}

function SecurityTab() {
  const [twoFactor, setTwoFactor] = useState(false)
  return (
    <>
      <SettingsCard
        title="Mot de passe"
        description="Utilisez au moins 8 caractères, dont un chiffre."
        footer={
          <Button size="lg" className="px-4">
            Mettre à jour le mot de passe
          </Button>
        }
      >
        <FormField label="Mot de passe actuel" htmlFor="pw-cur">
          <Input id="pw-cur" type="password" autoComplete="current-password" />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Nouveau mot de passe" htmlFor="pw-new">
            <Input id="pw-new" type="password" autoComplete="new-password" />
          </FormField>
          <FormField label="Confirmer le mot de passe" htmlFor="pw-conf">
            <Input id="pw-conf" type="password" autoComplete="new-password" />
          </FormField>
        </div>
      </SettingsCard>
      <SettingsCard
        padded={false}
        title="Authentification à deux facteurs"
        description="Ajoutez une couche de sécurité supplémentaire à votre compte."
      >
        <SwitchRow
          last
          label="Code par application d'authentification"
          description="Demander un code à chaque connexion depuis un nouvel appareil."
        >
          <Switch checked={twoFactor} onCheckedChange={setTwoFactor} />
        </SwitchRow>
      </SettingsCard>
    </>
  )
}

export default function Settings() {
  return (
    <>
      <PageHeader
        title="Paramètres"
        description="Gérez votre profil, votre entreprise et vos préférences."
      />
      <Tabs defaultValue="company" className="gap-6">
        <TabsList>
          <TabsTrigger value="profile">Profil</TabsTrigger>
          <TabsTrigger value="company">Entreprise</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="security">Sécurité</TabsTrigger>
        </TabsList>
        <div className="flex max-w-[720px] flex-col gap-6 pb-6">
          <TabsContent value="profile" className="flex flex-col gap-6">
            <ProfileTab />
          </TabsContent>
          <TabsContent value="company" className="flex flex-col gap-6">
            <CompanyTab />
          </TabsContent>
          <TabsContent value="notifications" className="flex flex-col gap-6">
            <NotificationsTab />
          </TabsContent>
          <TabsContent value="security" className="flex flex-col gap-6">
            <SecurityTab />
          </TabsContent>
        </div>
      </Tabs>
    </>
  )
}
