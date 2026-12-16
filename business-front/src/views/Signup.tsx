"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import {
  AuthShell,
  FormHeader,
  GoogleButton,
} from "@/components/app/auth-shell"
import { FormField } from "@/components/app/form-field"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"

export default function Signup() {
  const router = useRouter()
  const [accepted, setAccepted] = useState(false)
  const [password, setPassword] = useState("")
  const validPassword = password.length >= 8 && /\d/.test(password)

  return (
    <AuthShell>
      <FormHeader
        title="Créer votre compte"
        description="Commencez à créer les passeports numériques de vos produits en quelques minutes."
      />
      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault()
          if (accepted && validPassword) router.push("/dashboard")
        }}
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Prénom" htmlFor="s-first">
              <Input id="s-first" required autoComplete="given-name" />
            </FormField>
            <FormField label="Nom" htmlFor="s-last">
              <Input id="s-last" required autoComplete="family-name" />
            </FormField>
          </div>
          <FormField label="E-mail professionnel" htmlFor="s-mail">
            <Input id="s-mail" type="email" required autoComplete="email" />
          </FormField>
          <FormField label="Nom de la marque" htmlFor="s-brand">
            <Input id="s-brand" required />
          </FormField>
          <FormField label="Pays du siège" htmlFor="s-country">
            <NativeSelect id="s-country" defaultValue="France">
              <option>France</option>
              <option>Portugal</option>
              <option>Italie</option>
              <option>Espagne</option>
            </NativeSelect>
          </FormField>
          <FormField label="Mot de passe" htmlFor="s-pw">
            <Input
              id="s-pw"
              type="password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={password !== "" && !validPassword}
            />
          </FormField>
          <p className="text-sm text-muted-foreground">
            8 caractères minimum, dont un chiffre.
          </p>
          <div className="flex items-start gap-2 text-sm">
            <Checkbox
              checked={accepted}
              onCheckedChange={setAccepted}
              aria-label="Accepter les conditions"
              className="mt-0.5"
            />
            <span>
              J’accepte les conditions générales d’utilisation et la politique
              de confidentialité.
            </span>
          </div>
        </div>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={!accepted || !validPassword}
        >
          Créer mon compte
        </Button>
      </form>
      <GoogleButton />
      <p className="text-center text-sm text-muted-foreground">
        Vous avez déjà un compte ?{" "}
        <Link href="/login" className="font-medium text-foreground">
          Se connecter
        </Link>
      </p>
    </AuthShell>
  )
}
