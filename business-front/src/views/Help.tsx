"use client"

import { ExternalLink, Mail, Search } from "lucide-react"

import { HelpCategoryCard } from "@/components/app/help-category-card"
import { PageHeader } from "@/components/app/page-header"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { helpCategories, helpFaq, helpResources } from "@/data/help"
import { cn } from "@/lib/utils"

export default function Help() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <PageHeader
          title="Centre d’aide"
          description="Trouvez des réponses sur Meridian, la création de vos passeports et la réglementation européenne."
        />
        <div className="relative w-full max-w-[560px]">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            placeholder="Rechercher un article ou une question"
            aria-label="Rechercher un article ou une question"
            className="h-10 pl-9"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {helpCategories.map((category) => (
          <HelpCategoryCard key={category.title} {...category} />
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Questions fréquentes</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion defaultValue={[helpFaq[0].id]}>
              {helpFaq.map((item) => (
                <AccordionItem key={item.id} value={item.id}>
                  <AccordionTrigger className="py-4">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent>{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Besoin d’aide ?</CardTitle>
              <CardDescription>
                Notre équipe répond en moins de 24 h ouvrées.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {/* TODO: brancher l’adresse du support et le lien de démo. */}
              <Button size="lg" className="w-full">
                <Mail />
                Contacter le support
              </Button>
              <Button size="lg" variant="outline" className="w-full">
                Planifier une démo
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Ressources</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {helpResources.map((resource) => (
                <a
                  key={resource.label}
                  href={resource.href}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    buttonVariants({ variant: "ghost" }),
                    "justify-start gap-2 px-0 text-sm font-normal"
                  )}
                >
                  <ExternalLink className="size-4 text-muted-foreground" />
                  {resource.label}
                </a>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
