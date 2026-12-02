// Schema du DPP partage par l'assistant /products/new et la fiche produit.

export type DppField = {
  key: string
  label: string // libelle court (fiche produit)
  question: string // question posee dans l'assistant
  placeholder?: string
  multiline?: boolean
  required?: boolean
  hint?: string
}

export type DppSection = {
  id: string
  step: string // libelle du fil d'Ariane
  title: string // titre de la fiche produit
  heading: string // titre de l'etape
  intro: string
  audience?: string // ex: "Réservé B2B / Autorités"
  fields: DppField[]
}

export const dppSections: DppSection[] = [
  {
    id: "product",
    step: "Produit",
    title: "Informations produit",
    heading: "Parlons de votre produit",
    intro: "Ces informations sont visibles sur la page publique du passeport.",
    fields: [
      {
        key: "name",
        label: "Nom du produit",
        question: "Comment s'appelle votre produit ?",
        placeholder: "Ex. T-shirt Lugny",
        required: true,
      },
      {
        key: "category",
        label: "Catégorie",
        question: "Dans quelle catégorie se range-t-il ?",
        placeholder: "Ex. T-shirt",
        required: true,
      },
      {
        key: "sizes",
        label: "Tailles disponibles",
        question: "Quelles tailles proposez-vous ?",
        placeholder: "Ex. S, M, L, XL",
      },
      {
        key: "colors",
        label: "Couleurs disponibles",
        question: "Quels coloris proposez-vous ?",
        placeholder: "Ex. Vert chiné, Blanc",
      },
      {
        key: "description",
        label: "Descriptif du produit",
        question: "Comment décririez-vous votre produit ?",
        placeholder: "Quelques phrases",
        multiline: true,
      },
    ],
  },
  {
    id: "maker",
    step: "Fabricant",
    title: "Marque & fabricant",
    heading: "Qui fabrique ce produit ?",
    intro:
      "L'opérateur économique responsable du produit sur le marché européen.",
    fields: [
      {
        key: "brand",
        label: "Marque",
        question: "Quelle est la marque ?",
        placeholder: "Ex. FAGUO",
        required: true,
      },
      {
        key: "maker",
        label: "Fabricant",
        question: "Quel est le fabricant ?",
        placeholder: "Ex. Atelier Douro",
      },
      {
        key: "country",
        label: "Pays de fabrication",
        question: "Dans quel pays est-il fabriqué ?",
        placeholder: "Ex. Portugal",
        required: true,
      },
      {
        key: "site",
        label: "Site de fabrication",
        question: "Quel est le site de fabrication ?",
        placeholder: "Ex. Porto",
      },
      {
        key: "contact",
        label: "Point de contact",
        question: "Qui est le point de contact ?",
        placeholder: "contact@marque.fr",
      },
      {
        key: "website",
        label: "Site web",
        question: "Quel est votre site web ?",
        placeholder: "www.marque.fr",
      },
    ],
  },
  {
    id: "ids",
    step: "Identifiants",
    title: "Identifiants uniques",
    heading: "Quelques identifiants techniques",
    intro:
      "Ces codes ne sont pas affichés sur la page publique. Ils permettent à vos distributeurs et aux autorités de tracer précisément le produit.",
    audience: "Réservé B2B / Autorités",
    fields: [
      {
        key: "sku",
        label: "SKU",
        question: "Quel est votre code produit interne (SKU) ?",
        placeholder: "Ex. S26TS0108",
        required: true,
      },
      {
        key: "gtin",
        label: "GTIN",
        question: "Quel est le GTIN du produit ?",
        placeholder: "Ex. 3 700123 456789",
        required: true,
      },
      {
        key: "lot",
        label: "Numéro de lot",
        question: "Quel est le numéro de lot ?",
        placeholder: "Ex. LOT-2026-0914",
        hint: "Le numéro de lot permet de retrouver la série de production en cas de rappel produit.",
        required: true,
      },
      {
        key: "gln",
        label: "GLN",
        question: "GLN (numéro de localisation)",
        placeholder: "Ex. 3 012345 000017",
      },
      {
        key: "date",
        label: "Date de production",
        question: "Quand a-t-il été produit ?",
        placeholder: "Ex. Septembre 2026",
      },
    ],
  },
  {
    id: "composition",
    step: "Composition",
    title: "Composition",
    heading: "De quoi est-il fait ?",
    intro: "Matières et conformité chimique.",
    fields: [
      {
        key: "materials",
        label: "Matières",
        question: "Quelles matières composent le produit ?",
        placeholder: "Ex. Coton biologique 100 %",
        required: true,
      },
      {
        key: "reach",
        label: "Conformité REACH",
        question: "Est-il conforme REACH ?",
        placeholder: "Ex. Oui",
      },
    ],
  },
  {
    id: "care",
    step: "Entretien",
    title: "Entretien & durabilité",
    heading: "Comment l'entretenir ?",
    intro: "Consignes d'entretien et garantie.",
    fields: [
      {
        key: "care",
        label: "Consignes d'entretien",
        question: "Quelles sont les consignes d'entretien ?",
        placeholder: "Ex. Lavage 30 °C, séchage à plat",
        required: true,
      },
      {
        key: "warranty",
        label: "Période de garantie",
        question: "Quelle est la période de garantie ?",
        placeholder: "Ex. 24 mois",
        required: true,
      },
    ],
  },
  {
    id: "compliance",
    step: "Conformité",
    title: "Conformité & certifications",
    heading: "Conformité et certifications",
    intro: "Labels, empreinte carbone et réglementation.",
    audience: "B2B + Autorités",
    fields: [
      {
        key: "labels",
        label: "Certifications",
        question: "Quelles certifications possédez-vous ?",
        placeholder: "Ex. GOTS, OEKO-TEX",
      },
      {
        key: "carbon",
        label: "Empreinte carbone",
        question: "Quelle est l'empreinte carbone ?",
        placeholder: "Ex. 4,2 kg CO₂e",
      },
      {
        key: "azo",
        label: "Colorants azoïques",
        question: "Contient-il des colorants azoïques ?",
        placeholder: "Ex. Non",
      },
      {
        key: "eu",
        label: "Réglementation UE",
        question: "Est-il conforme à la réglementation UE ?",
        placeholder: "Ex. Oui",
      },
    ],
  },
  {
    id: "docs",
    step: "Documents",
    title: "Documents & fin de vie",
    heading: "Documents et fin de vie",
    intro: "Justificatifs et consignes de fin de vie.",
    fields: [
      {
        key: "sds",
        label: "Fiche de données de sécurité",
        question: "Avez-vous une fiche de données de sécurité ?",
        placeholder: "Nom du fichier ou lien",
        required: true,
      },
      {
        key: "disposal",
        label: "Instructions d'élimination",
        question: "Comment l'éliminer ?",
        placeholder: "Ex. Point de collecte textile",
      },
      {
        key: "recycling",
        label: "Recyclage",
        question: "Comment le recycler ?",
        placeholder: "Ex. Filière de recyclage textile",
      },
      {
        key: "endContact",
        label: "Contact",
        question: "Qui contacter pour la fin de vie ?",
        placeholder: "recyclage@marque.fr",
      },
    ],
  },
]

export type DppValues = Record<string, string>

export const sampleValues: DppValues = {
  name: "T-shirt Lugny",
  category: "T-shirt",
  sizes: "S, M, L, XL",
  colors: "Vert chiné, Blanc, Noir",
  description: "T-shirt en coton biologique, coupe droite.",
  brand: "FAGUO",
  maker: "Atelier Douro",
  country: "Portugal",
  site: "Porto",
  contact: "contact@faguo.fr",
  website: "www.faguo-store.com",
  sku: "S26TS0108",
  gtin: "3 700123 456789",
  lot: "LOT-2026-0914",
  gln: "3 012345 000017",
  date: "Septembre 2026",
  materials: "Coton biologique 100 %",
  reach: "Oui",
  care: "Lavage 30 °C, séchage à plat",
  warranty: "24 mois",
  labels: "GOTS, OEKO-TEX Standard 100",
  carbon: "4,2 kg CO₂e",
  azo: "Non",
  eu: "Oui",
  sds: "fds-lugny.pdf",
  disposal: "Point de collecte textile",
  recycling: "Filière de recyclage textile",
  endContact: "recyclage@faguo.fr",
}

export function missingFields(section: DppSection, values: DppValues) {
  return section.fields.filter((f) => f.required && !values[f.key]?.trim())
}
