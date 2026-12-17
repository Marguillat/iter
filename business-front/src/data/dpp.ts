// Schema du DPP partage par l'assistant /products/new et la fiche produit.
// Les textes, badges et types de reponse reprennent la maquette Figma MERIDIAN
// (section "Assistant DPP (/products/new)").

export type DppFieldType =
  | "text"
  | "chips" // choix multiple (+ saisie libre optionnelle)
  | "choice" // choix unique (Oui / Non...)
  | "upload" // image ou logo
  | "pictos" // pictogrammes d'entretien
  | "composition" // texte libre structure automatiquement

export type DppBadge = { label: string; icon: "globe" | "lock" | "shield" }

export type DppField = {
  key: string
  label: string // libelle court (fiche produit)
  question: string // question posee dans l'assistant
  pending?: string // libelle de la ligne "a venir" (defaut: question)
  type?: DppFieldType
  placeholder?: string
  required?: boolean
  hint?: string
  hintMissing?: string // aide affichee quand le champ est manquant (reprise)
  badge?: DppBadge // visibilite de la reponse
  badgeTip?: string
  options?: string[] // chips / choice
  custom?: { label: string; placeholder: string } // chips : saisie libre
  extra?: { key: string; label: string; placeholder: string } // 2e champ texte
  accept?: string // upload
  maxMb?: number // upload
  showIf?: (values: DppValues) => boolean
  wizard?: false // absent de l'assistant (valeur derivee ou geree ailleurs)
  detail?: false // absent de la fiche produit
}

export type DppSection = {
  id: string
  step: string // libelle du fil d'Ariane
  eyebrow: string // sur-titre de l'etape
  title: string // titre de la fiche produit / recapitulatif
  heading: string // titre de l'etape
  intro: string
  badge?: DppBadge // badge de visibilite de l'etape
  badgeTip?: string
  lockedNote?: boolean // rappel de confidentialite sous l'apercu
  audience?: string // affiche sur la fiche produit
  fields: DppField[]
}

export type CarePicto = { id: string; label: string }

export const carePictos: CarePicto[] = [
  { id: "wash30", label: "Lavage 30°" },
  { id: "nobleach", label: "Sans javel" },
  { id: "iron", label: "Repassage doux" },
  { id: "nodry", label: "Pas de sèche-linge" },
]

export const TIP_PUBLIC = "Visible par tous sur la page publique du passeport."
export const TIP_B2B =
  "Visible uniquement par vos partenaires B2B et les autorités de contrôle."
export const TIP_PUBLIC_AUTH =
  "Visible publiquement. Le détail complet reste réservé aux autorités."

const PUBLIC: DppBadge = { label: "Public", icon: "globe" }
const B2B: DppBadge = { label: "B2B + Autorités", icon: "lock" }

export const dppSections: DppSection[] = [
  {
    id: "product",
    step: "Produit",
    eyebrow: "Produit",
    title: "Informations produit",
    heading: "Commençons par votre produit",
    intro:
      "Ces informations apparaîtront sur la page publique de votre passeport, consultable par vos clients.",
    fields: [
      {
        key: "name",
        label: "Nom du produit",
        question: "Quel est le nom de votre produit ?",
        placeholder: "Ex. T-shirt Lugny",
        hint: "Le nom tel qu’il apparaîtra sur la page publique du passeport.",
        badge: PUBLIC,
        badgeTip: TIP_PUBLIC,
        required: true,
      },
      {
        key: "category",
        label: "Catégorie",
        question: "Dans quelle catégorie se situe votre produit ?",
        placeholder: "Ex. T-shirt",
        hint: "Choisissez la catégorie la plus proche de votre produit.",
        badge: PUBLIC,
        badgeTip: TIP_PUBLIC,
        required: true,
      },
      {
        key: "sizes",
        label: "Tailles disponibles",
        question: "Quelles tailles sont disponibles ?",
        type: "chips",
        options: ["XS", "S", "M", "L", "XL", "XXL"],
      },
      {
        key: "colors",
        label: "Couleurs disponibles",
        question: "Quelles couleurs sont disponibles ?",
        pending: "Couleur",
        type: "chips",
        options: ["Vert chiné", "Écru", "Beige", "Violet"],
        custom: {
          label: "Ajouter une autre couleur",
          placeholder: "Ex. Vert anis",
        },
        hint: "Les couleurs d’un même modèle partagent ce passeport. Les données propres à chaque teinture sont suivies par lot.",
        badge: PUBLIC,
        badgeTip: TIP_PUBLIC,
      },
      {
        key: "description",
        label: "Descriptif du produit",
        question: "Décrivez votre produit en quelques lignes",
        pending: "Descriptif du produit",
        placeholder: "Quelques phrases",
        hint: "Ce texte apparaît en introduction de la page publique du passeport.",
        badge: PUBLIC,
        badgeTip: TIP_PUBLIC,
      },
      {
        key: "image",
        label: "Image du produit",
        question: "Ajoutez une image du produit",
        pending: "Image du produit",
        type: "upload",
        accept: "image/jpeg,image/png",
        maxMb: 2,
        placeholder: "Glissez une image ou cliquez pour parcourir",
        hint: "JPG ou PNG, format carré conseillé, 2 Mo maximum.",
        badge: PUBLIC,
        badgeTip: TIP_PUBLIC,
        detail: false,
      },
    ],
  },
  {
    id: "maker",
    step: "Fabricant",
    eyebrow: "Marque & fabricant",
    title: "Marque & Fabricant",
    heading: "Qui fabrique et commercialise ce produit ?",
    intro:
      "Ces informations identifient l’entreprise responsable du produit auprès de vos clients.",
    fields: [
      {
        key: "brand",
        label: "Marque",
        question: "Quelle est la marque qui vend ce produit ?",
        placeholder: "Ex. FAGUO",
        hint: "Le nom commercial tel qu’il figure sur l’étiquette.",
        badge: PUBLIC,
        badgeTip: TIP_PUBLIC,
        required: true,
      },
      {
        key: "sameMaker",
        label: "Fabricant identique à la marque",
        question: "Le fabricant est-il la même entité que la marque ?",
        type: "choice",
        options: ["Oui", "Non"],
        hint: "Si non, nous vous demanderons les coordonnées du fabricant.",
      },
      {
        key: "maker",
        label: "Fabricant",
        question: "Quel est le fabricant ?",
        placeholder: "Ex. Atelier Douro",
        showIf: (v) => v.sameMaker === "Non",
      },
      {
        key: "site",
        label: "Site de fabrication",
        question: "Quelle est l’adresse du site de fabrication ?",
        placeholder: "Ex. Atelier partenaire audité, Portugal",
        hint: "Seul le pays sera visible publiquement. L’adresse complète n’est partagée qu’avec les autorités de contrôle.",
        required: true,
      },
      {
        key: "country",
        label: "Pays de fabrication",
        question: "Dans quel pays est-il fabriqué ?",
        wizard: false, // deduit de l'adresse du site
      },
      {
        key: "contact",
        label: "Point de contact",
        question: "Quel est le point de contact pour vos clients ?",
        pending: "Point de contact",
        placeholder: "Ex. Via faguo-store.com",
        hint: "Adresse e-mail ou page de contact affichée sur le passeport.",
        badge: PUBLIC,
        badgeTip: TIP_PUBLIC,
      },
      {
        key: "website",
        label: "Site web",
        question: "Quel est le site web du fabricant ?",
        pending: "Site web du fabricant",
        placeholder: "www.marque.fr",
        hint: "Lien affiché sur la page publique du passeport.",
        badge: PUBLIC,
        badgeTip: TIP_PUBLIC,
      },
      {
        key: "logo",
        label: "Logo du fabricant",
        question: "Ajoutez le logo du fabricant",
        pending: "Logo du fabricant",
        type: "upload",
        accept: "image/svg+xml,image/png",
        maxMb: 1,
        placeholder: "Glissez un fichier ou cliquez pour parcourir",
        hint: "SVG ou PNG sur fond transparent, 1 Mo maximum.",
        badge: PUBLIC,
        badgeTip: TIP_PUBLIC,
        detail: false,
      },
    ],
  },
  {
    id: "ids",
    step: "Identifiants",
    eyebrow: "Identifiants uniques",
    title: "Identifiants uniques",
    heading: "Quelques identifiants techniques",
    intro:
      "Ces codes ne sont pas affichés sur la page publique. Ils permettent à vos distributeurs et aux autorités de tracer précisément le produit.",
    badge: { label: "Réservé B2B / Autorités", icon: "lock" },
    badgeTip: TIP_B2B,
    lockedNote: true,
    audience: "Réservé B2B / Autorités",
    fields: [
      {
        key: "sku",
        label: "SKU",
        question: "Quel est votre code produit interne (SKU) ?",
        placeholder: "Ex. S26TS0108",
        hint: "Votre référence interne, utilisée pour retrouver le produit dans Iter.",
        badge: B2B,
        badgeTip: TIP_B2B,
        required: true,
      },
      {
        key: "gtin",
        label: "GTIN",
        question: "Quel est le GTIN du produit ?",
        placeholder: "Ex. 3 700123 456789",
        hint: "Le GTIN (Global Trade Item Number) est l’identifiant à 13–14 chiffres de votre code-barres. Vous le trouverez sur l’étiquette de votre produit.",
        badge: B2B,
        badgeTip: TIP_B2B,
        required: true,
      },
      {
        key: "gln",
        label: "GLN",
        question: "Quel est le GLN du site de production ?",
        pending: "GLN (numéro de localisation)",
        placeholder: "Ex. 3 012345 000017",
        hint: "Le Global Location Number identifie le site où le produit a été fabriqué.",
        badge: B2B,
        badgeTip: TIP_B2B,
      },
      {
        key: "date",
        label: "Date de production",
        question: "Quelle est la date de production ?",
        pending: "Date de production",
        placeholder: "Ex. Septembre 2026",
        hint: "Le mois et l’année suffisent.",
        badge: B2B,
        badgeTip: TIP_B2B,
      },
      {
        key: "lot",
        label: "Numéro de lot",
        question: "Quel est le numéro de lot ?",
        pending: "Numéro de lot",
        placeholder: "Ex. LOT-2026-0914",
        hint: "Permet de retrouver la série de production en cas de rappel produit.",
        hintMissing:
          "Information manquante. Le numéro de lot permet de retrouver la série de production en cas de rappel produit.",
        badge: B2B,
        badgeTip: TIP_B2B,
        required: true,
      },
    ],
  },
  {
    id: "composition",
    step: "Composition",
    eyebrow: "Composition",
    title: "Composition",
    heading: "De quelles matières est-il composé ?",
    intro:
      "Décrivez la composition avec vos mots, par exemple « 80 % coton bio et 20 % polyester recyclé ». Nous structurons automatiquement les données.",
    fields: [
      {
        key: "materials",
        label: "Matières",
        question: "De quelles matières est-il composé ?",
        type: "composition",
        placeholder: "Ex. 80 % coton bio et 20 % polyester recyclé",
        required: true,
      },
      {
        key: "reach",
        label: "Conformité REACH",
        question: "Conformité REACH",
        type: "choice",
        options: ["Conforme", "Non vérifié"],
        hint: "Confirme que le produit respecte la réglementation européenne sur les substances chimiques. La liste détaillée des produits chimiques utilisés reste réservée aux autorités et pourra être jointe à l’étape Documents.",
        badge: { label: "Public + Autorités", icon: "globe" },
        badgeTip: TIP_PUBLIC_AUTH,
      },
    ],
  },
  {
    id: "care",
    step: "Entretien",
    eyebrow: "Entretien & durabilité",
    title: "Entretien & Durabilité",
    heading: "Comment ce produit doit-il être entretenu ?",
    intro:
      "Sélectionnez les consignes qui s’appliquent. Elles seront affichées sous forme de pictogrammes sur la page publique.",
    badge: { label: "Visible publiquement", icon: "globe" },
    badgeTip: TIP_PUBLIC,
    fields: [
      {
        key: "care",
        label: "Consignes d'entretien",
        question: "Instructions d’entretien",
        type: "pictos",
        hint: "Cliquez sur un pictogramme pour l’activer ou le désactiver.",
        required: true,
      },
      {
        key: "warranty",
        label: "Période de garantie",
        question: "Quelle est la période de garantie ?",
        pending: "Période de garantie",
        placeholder: "Ex. 24 mois",
        hint: "Durée de la garantie commerciale proposée à vos clients.",
        badge: PUBLIC,
        badgeTip: TIP_PUBLIC,
        required: true,
      },
    ],
  },
  {
    id: "compliance",
    step: "Conformité",
    eyebrow: "Conformité & certifications",
    title: "Conformité & Certifications",
    heading: "Votre produit dispose-t-il de certifications ?",
    intro:
      "Les certifications renforcent la confiance de vos clients et facilitent les contrôles réglementaires.",
    badge: { label: "Vérifié par les autorités", icon: "shield" },
    badgeTip:
      "Ces informations peuvent être vérifiées par les autorités de contrôle.",
    audience: "B2B + Autorités",
    fields: [
      {
        key: "labels",
        label: "Certifications",
        question: "Certifications",
        type: "chips",
        options: ["OEKO-TEX Standard 100", "GOTS", "Fairtrade", "B Corp"],
        extra: {
          key: "carbon",
          label: "Empreinte carbone du produit",
          placeholder: "Ex. 6,2 kg CO₂e",
        },
      },
      {
        key: "carbon",
        label: "Empreinte carbone",
        question: "Empreinte carbone du produit",
        wizard: false, // saisie avec les certifications
      },
      {
        key: "azo",
        label: "Absence de colorants azoïques",
        question: "Confirmez-vous l’absence de colorants azoïques nocifs ?",
        type: "choice",
        options: ["Oui", "Non"],
      },
      {
        key: "eu",
        label: "Réglementation UE",
        question:
          "Le produit est-il conforme à la réglementation UE applicable ?",
        type: "choice",
        options: ["Oui", "Non"],
        hint: "Le dossier de conformité complet (REACH, fiche de sécurité) pourra être joint à l’étape suivante.",
      },
    ],
  },
  {
    id: "docs",
    step: "Documents",
    eyebrow: "Documents & fin de vie",
    title: "Documents & Fin de vie",
    heading: "Derniers justificatifs et consignes de fin de vie",
    intro:
      "Déclaration REACH, fiche de sécurité ou certificats : ces documents renforcent la fiabilité de votre passeport. Vous pourrez en ajouter d’autres plus tard.",
    fields: [
      {
        key: "sds",
        label: "Fiche de données de sécurité",
        question: "Avez-vous une fiche de données de sécurité ?",
        wizard: false, // deduite des documents ajoutes
        required: true,
      },
      {
        key: "disposal",
        label: "Instructions d'élimination",
        question: "Instructions d’élimination",
        placeholder: "Ex. À déposer en point de collecte textile",
        wizard: false,
      },
      {
        key: "recycling",
        label: "Consignes de recyclage",
        question: "Consignes de recyclage",
        placeholder: "Ex. Filière de recyclage textile",
        wizard: false,
      },
      {
        key: "endContact",
        label: "Contact fin de vie",
        question: "Contact pour l’élimination",
        placeholder: "recyclage@marque.fr",
        wizard: false,
      },
    ],
  },
]

export type DppValues = Record<string, string>

// --- Documents (etape 7) : stockes en JSON dans values.docs ---------------

export type DppDoc = { name: string; tag: string; size: string }

export const TAG_SDS = "Fiche de sécurité"

export function readDocs(values: DppValues): DppDoc[] {
  try {
    return JSON.parse(values.docs || "[]") as DppDoc[]
  } catch {
    return []
  }
}

export function classifyDoc(name: string): string {
  if (/fds|s[eé]curit|\bsds\b|msds/i.test(name)) return TAG_SDS
  if (/certif|gots|oeko|label/i.test(name)) return "Certification"
  if (/test|rapport|essai/i.test(name)) return "Test"
  return "Document"
}

export function formatSize(bytes: number) {
  if (bytes >= 1024 * 1024)
    return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`
  return `${Math.max(1, Math.round(bytes / 1024))} Ko`
}

// Derive `sds` des documents : un document taggue "Fiche de sécurité" suffit.
export function withDocs(values: DppValues, docs: DppDoc[]): DppValues {
  return {
    ...values,
    docs: JSON.stringify(docs),
    sds: docs.find((d) => d.tag === TAG_SDS)?.name ?? "",
  }
}

// --- Composition (etape 4) --------------------------------------------------

export type CompRow = { name: string; tag?: string; pct: number }

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// "97 % coton recyclé et bio, 2 % polyester, 1 % viscose" -> lignes structurees.
export function parseComposition(text: string): CompRow[] {
  const items = [
    ...text.matchAll(
      /(\d+(?:[.,]\d+)?)\s*%\s*([^,%]*?)(?=\s+et\s+\d|\s*,|\s*$)/g
    ),
  ].map((m) => ({
    pct: parseFloat(m[1].replace(",", ".")),
    name: m[2].trim().replace(/\s+et\s+/g, " & "),
  }))
  const rows: CompRow[] = []
  const plain: typeof items = []
  for (const it of items) {
    if (!it.name) continue
    if (/recycl/i.test(it.name))
      rows.push({ ...it, name: cap(it.name), tag: "Recyclé" })
    else if (/\bbio\b|organi/i.test(it.name))
      rows.push({ ...it, name: cap(it.name), tag: "Bio" })
    else plain.push(it)
  }
  if (plain.length === 1)
    rows.push({ name: cap(plain[0].name), pct: plain[0].pct })
  else if (plain.length > 1)
    rows.push({
      name: cap(plain.map((p) => p.name).join(" & ")),
      tag: "Mélange",
      pct: plain.reduce((a, p) => a + p.pct, 0),
    })
  return rows.sort((a, b) => b.pct - a.pct)
}

export function readComposition(values: DppValues): CompRow[] {
  try {
    if (values.compRows) return JSON.parse(values.compRows) as CompRow[]
  } catch {}
  return parseComposition(values.materials ?? "")
}

export const compTotal = (rows: CompRow[]) =>
  Math.round(rows.reduce((a, r) => a + (Number(r.pct) || 0), 0) * 10) / 10

// --- Listes (chips) ---------------------------------------------------------

export const splitList = (v?: string) =>
  (v ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)

const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL"]

// ["S","M","L","XL"] -> "S à XL" ; sinon liste
export function sizeRange(v?: string) {
  const l = splitList(v)
  if (l.length < 2) return l[0] ?? ""
  const idx = l.map((s) => SIZE_ORDER.indexOf(s))
  const sorted = [...idx].sort((a, b) => a - b)
  const contiguous =
    idx.every((i) => i >= 0) &&
    sorted.every((n, i) => i === 0 || n === sorted[i - 1] + 1)
  return contiguous
    ? `${SIZE_ORDER[sorted[0]]} à ${SIZE_ORDER[sorted[sorted.length - 1]]}`
    : l.join(", ")
}

// Pays (+ drapeau) deduit de l'adresse du site : dernier segment apres une virgule.
const FLAGS: Record<string, string> = {
  france: "🇫🇷",
  portugal: "🇵🇹",
  espagne: "🇪🇸",
  italie: "🇮🇹",
  allemagne: "🇩🇪",
  belgique: "🇧🇪",
  pologne: "🇵🇱",
  roumanie: "🇷🇴",
  maroc: "🇲🇦",
  tunisie: "🇹🇳",
  turquie: "🇹🇷",
  inde: "🇮🇳",
  bangladesh: "🇧🇩",
  chine: "🇨🇳",
  vietnam: "🇻🇳",
  "royaume-uni": "🇬🇧",
}

export function countryOf(site?: string) {
  const name = (site ?? "").split(",").pop()?.trim() ?? ""
  if (!name) return null
  return { name, flag: FLAGS[name.toLowerCase()] ?? "" }
}

export const sampleValues: DppValues = {
  name: "T-shirt Lugny",
  category: "T-shirt",
  sizes: "S, M, L, XL",
  colors: "Vert chiné, Écru, Beige",
  description:
    "T-shirt oversize au design rétro, en jersey chiné épais : col épais, coupe large.",
  brand: "FAGUO",
  sameMaker: "Oui",
  site: "Atelier partenaire audité, Portugal",
  country: "Portugal",
  contact: "Via faguo-store.com",
  website: "www.faguo-store.com",
  sku: "S26TS0108",
  gtin: "3 700123 456789",
  lot: "LOT-2026-0914",
  gln: "3 012345 000017",
  date: "Septembre 2026",
  materials: "97 % coton recyclé et bio, 2 % polyester, 1 % viscose",
  reach: "Conforme",
  care: "Lavage 30°, Repassage doux, Pas de sèche-linge",
  warranty: "24 mois",
  labels: "OEKO-TEX Standard 100, GOTS",
  carbon: "6,2 kg CO₂e",
  azo: "Oui",
  eu: "Oui",
  sds: "FDS_Lugny.pdf",
  docs: JSON.stringify([
    {
      name: "Certificat_BCorp_FAGUO.pdf",
      tag: "Certification",
      size: "1,2 Mo",
    },
    { name: "Rapport_Test_Solidite.pdf", tag: "Test", size: "640 Ko" },
    { name: "FDS_Lugny.pdf", tag: TAG_SDS, size: "310 Ko" },
  ] satisfies DppDoc[]),
  disposal: "À déposer en point de collecte textile",
  recycling:
    "Coton majoritaire, à renvoyer via le programme Seconde Vie de FAGUO",
  endContact: "Programme Seconde Vie",
}

// Brouillon de la variante "Resume" : numero de lot, garantie et FDS manquants.
export function resumeValues(): DppValues {
  return withDocs(
    { ...sampleValues, lot: "", warranty: "" },
    readDocs(sampleValues).filter((d) => d.tag !== TAG_SDS)
  )
}

const isEmpty = (v?: string) => !v?.trim()

export function missingFields(section: DppSection, values: DppValues) {
  return section.fields.filter(
    (f) =>
      f.required && (!f.showIf || f.showIf(values)) && isEmpty(values[f.key])
  )
}
