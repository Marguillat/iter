import {
  CreditCard,
  FileCheck,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react"

export type HelpCategory = {
  icon: LucideIcon
  title: string
  description: string
  count: number
}

export const helpCategories: HelpCategory[] = [
  {
    icon: Sparkles,
    title: "Prise en main",
    description:
      "Créer votre compte, configurer votre entreprise et votre marque.",
    count: 6,
  },
  {
    icon: FileCheck,
    title: "Créer un DPP",
    description:
      "L’assistant étape par étape, les champs obligatoires et la vérification.",
    count: 12,
  },
  {
    icon: QrCode,
    title: "QR code & étiquettes",
    description: "Télécharger, imprimer et placer le QR code sur vos produits.",
    count: 5,
  },
  {
    icon: ShieldCheck,
    title: "Réglementation ESPR",
    description: "Calendrier, obligations et acte délégué textile.",
    count: 8,
  },
  {
    icon: Lock,
    title: "Données & accès",
    description:
      "Ce que voient les consommateurs, les professionnels et les autorités.",
    count: 4,
  },
  {
    icon: CreditCard,
    title: "Compte & facturation",
    description: "Abonnement, factures et moyens de paiement.",
    count: 7,
  },
]

export const helpFaq = [
  {
    id: "dpp",
    question: "Qu’est-ce qu’un passeport numérique produit (DPP) ?",
    answer:
      "Un dossier numérique accessible par QR code qui regroupe les informations d’un produit : composition, origine, entretien, recyclage et conformité. Il est imposé par le règlement européen ESPR.",
  },
  {
    id: "textile",
    question: "Quand le DPP deviendra-t-il obligatoire pour le textile ?",
    answer: "À compléter : calendrier de l’acte délégué textile.",
  },
  {
    id: "variants",
    question: "Faut-il un DPP par couleur ou par taille ?",
    answer: "À compléter.",
  },
  {
    id: "edit",
    question: "Puis-je modifier un DPP après sa génération ?",
    answer: "À compléter.",
  },
  {
    id: "confidential",
    question: "Qui peut voir les informations confidentielles ?",
    answer: "À compléter.",
  },
]

// TODO: renseigner les vrais liens (support, démo, bonnes pratiques QR).
export const helpResources = [
  {
    label: "Règlement ESPR (EUR-Lex)",
    href: "https://eur-lex.europa.eu/eli/reg/2024/1781/oj",
  },
  { label: "Bonnes pratiques QR code", href: "#" },
]
