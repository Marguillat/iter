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
import { Input } from "@/components/ui/input"

export default function Login() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  return (
    <AuthShell>
      <FormHeader
        title="Connexion"
        description="Accédez à vos passeports numériques produits."
      />
      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault()
          router.push("/dashboard")
        }}
      >
        <div className="flex flex-col gap-4">
          <FormField label="E-mail professionnel" htmlFor="l-mail">
            <Input
              id="l-mail"
              type="email"
              required
              autoComplete="email"
              placeholder="camille.armand@faguo.fr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </FormField>
          <FormField label="Mot de passe" htmlFor="l-pw">
            <Input
              id="l-pw"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </FormField>
        </div>
        <Button type="submit" size="lg" className="w-full">
          Se connecter
        </Button>
      </form>
      <GoogleButton />
      <p className="text-center text-sm text-muted-foreground">
        Vous n’avez pas de compte ?{" "}
        <Link href="/signup" className="font-medium text-foreground">
          Créer un compte
        </Link>
      </p>
    </AuthShell>
  )
}
