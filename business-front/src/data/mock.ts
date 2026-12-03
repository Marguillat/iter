// Donnees de demonstration : l'API ne couvre pas encore le tableau de bord,
// la facturation ni les parametres. Ces donnees alimentent l'interface.

export type ProductStatus = "Validé" | "En cours" | "À risque"

export type MockProduct = {
  id: string
  name: string
  category: string
  createdAt: string // ISO
  country: string
  countryCode: string
  supplier: string
  status: ProductStatus
}

const categories = ["T-shirt", "Pull", "Jean", "Veste", "Robe"]
const countries: [string, string][] = [
  ["France", "FR"],
  ["Portugal", "PT"],
  ["Italie", "IT"],
  ["Espagne", "ES"],
]
const statuses: ProductStatus[] = ["Validé", "Validé", "En cours", "À risque"]

export const mockProducts: MockProduct[] = Array.from(
  { length: 24 },
  (_, i) => {
    const [country, countryCode] = countries[i % countries.length]
    const d = new Date(Date.UTC(2026, 10, 18 - i))
    return {
      id: `#${54365 - i}`,
      name: `Produit ${54365 - i}`,
      category: categories[i % categories.length],
      createdAt: d.toISOString(),
      country,
      countryCode,
      supplier: `Fournisseur ${(i % 3) + 1}`,
      status: statuses[i % statuses.length],
    }
  }
)

export const mockUser = {
  initials: "JD",
  name: "John DOE",
  email: "johndoe@gmail.com",
}

export const mockInvoices = [
  { number: "FAC-2026-011", date: "1 nov. 2026", amount: "149,00 €" },
  { number: "FAC-2026-010", date: "1 oct. 2026", amount: "149,00 €" },
  { number: "FAC-2026-009", date: "1 sept. 2026", amount: "149,00 €" },
  { number: "FAC-2026-008", date: "1 août 2026", amount: "149,00 €" },
]
