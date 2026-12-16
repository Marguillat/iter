# business-front

Dashboard côté entreprise (créateur de passeports numériques produits), implémenté depuis la maquette Figma MERIDIAN.

- Le passeport public / mobile (scan du QR code) reste dans `open-front`.
- Stack : Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, shadcn (base-nova).
- Dev : `npm install && npm run dev` (port 5174).
- Build : `npm run build && npm start` (sortie `standalone`, utilisée par le `Dockerfile`, port 3000 dans le conteneur).
- Variables : `NEXT_PUBLIC_OPEN_API_URL` (API), `NEXT_PUBLIC_OPEN_FRONT_URL` (URL du passeport public, pour les liens/QR).
- Les écrans dashboard, assistant DPP, paramètres, facturation et connexion utilisent des données de démonstration (`src/data`).

## Organisation

- `src/app/` : routes (App Router). `(dashboard)/` regroupe les pages qui partagent la barre latérale ; `login/` et `signup/` sont hors layout.
- `src/views/` : contenu des écrans (Client Components), rendus par les `page.tsx`.
- `src/components/` : composants `ui/` (shadcn) et `app/` (layout, tableaux, formulaires).
