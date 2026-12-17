"use client"

import { CircleCheck, CreditCard, Download } from "lucide-react"

import { PageHeader } from "@/components/app/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { mockInvoices } from "@/data/mock"

function Section({
  title,
  description,
  badge,
  footer,
  children,
}: {
  title: string
  description: string
  badge?: React.ReactNode
  footer?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Card className="gap-0 py-0 shadow-xs">
      <CardHeader className="flex flex-row items-start justify-between gap-4 px-6 pt-6">
        <div className="flex flex-col gap-1.5">
          <CardTitle className="text-xl leading-6 font-semibold">
            {title}
          </CardTitle>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        {badge}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4 p-6">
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

function Meter({
  label,
  value,
  percent,
}: {
  label: string
  value: string
  percent: number
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">{value}</span>
      </div>
      <Progress value={percent} />
    </div>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

export default function Billing() {
  return (
    <>
      <PageHeader
        title="Facturation"
        description="Gérez votre abonnement, votre moyen de paiement et vos factures."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Section
          title="Abonnement"
          description="Votre offre actuelle et sa prochaine échéance."
          badge={<Badge variant="secondary">Mensuel</Badge>}
          footer={
            <>
              <Button variant="outline" size="lg" className="px-4">
                Gérer l’abonnement
              </Button>
              <Button size="lg" className="px-4">
                Changer d’offre
              </Button>
            </>
          }
        >
          <p className="font-medium">Offre Pro</p>
          <div className="flex items-end gap-1.5">
            <span className="text-3xl leading-[30px] font-semibold tracking-[-0.03em]">
              149 €
            </span>
            <span className="text-sm text-muted-foreground">HT / mois</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Prochain renouvellement le 1 décembre 2026.
          </p>
        </Section>
        <Section
          title="Consommation"
          description="Utilisation sur la période en cours (1 – 30 nov. 2026)."
        >
          <Meter label="Passeports publiés" value="137 / 500" percent={27} />
          <Meter label="Utilisateurs" value="3 / 5" percent={60} />
          <Meter
            label="Stockage des documents"
            value="1,2 / 10 Go"
            percent={12}
          />
        </Section>
        <Section
          title="Moyen de paiement"
          description="Carte utilisée pour le prélèvement mensuel."
          footer={
            <Button variant="outline" size="lg" className="px-4">
              Modifier le moyen de paiement
            </Button>
          }
        >
          <div className="flex items-center gap-4">
            <span className="flex size-8 items-center justify-center rounded-[10px] border bg-muted">
              <CreditCard className="size-[18px]" />
            </span>
            <div className="flex flex-1 flex-col gap-0.5 text-sm">
              <span className="font-medium">Visa se terminant par 4242</span>
              <span className="text-muted-foreground">Expire le 08/2028</span>
            </div>
            <Badge variant="outline">Par défaut</Badge>
          </div>
        </Section>
        <Section
          title="Informations de facturation"
          description="Ces informations figurent sur vos factures."
          footer={
            <Button variant="outline" size="lg" className="px-4">
              Modifier
            </Button>
          }
        >
          <div className="grid grid-cols-2 gap-4">
            <Field label="Raison sociale" value="FAGUO SAS" />
            <Field label="E-mail de facturation" value="compta@faguo.fr" />
            <Field label="Adresse" value="44000 Nantes, France" />
            <Field label="N° de TVA" value="FR12 912345678" />
          </div>
        </Section>
      </div>
      <Section
        title="Historique des factures"
        description="Téléchargez vos factures au format PDF."
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>N° de facture</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Montant</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="w-[160px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockInvoices.map((inv) => (
              <TableRow key={inv.number}>
                <TableCell>{inv.number}</TableCell>
                <TableCell>{inv.date}</TableCell>
                <TableCell>{inv.amount}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="h-auto rounded-lg py-0.5">
                    <CircleCheck />
                    Payée
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button variant="ghost" className="h-8 px-3 text-[#404040]">
                    <Download />
                    Télécharger
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>
    </>
  )
}
