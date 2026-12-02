# business-front

Dashboard côté entreprise (créateur de passeports numériques produits), implémenté depuis la maquette Figma MERIDIAN.

- Le passeport public / mobile (scan du QR code) reste dans `open-front`.
- Stack : Vite, React 19, TypeScript, Tailwind v4, shadcn (base-nova), react-router.
- Dev : `npm install && npm run dev` (port 5174).
- Variables : `VITE_OPEN_API_URL` (API), `VITE_OPEN_FRONT_URL` (URL du passeport public, pour les liens/QR).
- Les écrans dashboard, assistant DPP, paramètres, facturation et connexion utilisent des données de démonstration (`src/data`).
