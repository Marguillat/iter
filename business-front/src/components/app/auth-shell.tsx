import Image from "next/image"

import { IterLogo } from "@/components/iter-logo"

// Gabarit commun Login / Signup : formulaire a gauche, visuel et temoignage a droite.
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh bg-background">
      <div className="flex flex-1 flex-col p-6 sm:p-10">
        <IterLogo />
        <div className="flex flex-1 items-center justify-center py-8">
          <div className="flex w-full max-w-[360px] flex-col gap-6">
            {children}
          </div>
        </div>
      </div>
      <aside className="hidden flex-1 flex-col justify-end gap-6 bg-muted p-16 lg:flex">
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-[10px]">
          <Image
            src="/auth/store.jpg"
            alt="Une commerçante remet un sac à une cliente dans sa boutique"
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 0px"
            className="object-cover"
          />
        </div>
        <figure className="flex flex-col gap-2">
          <blockquote>
            « Avec Iter, nous avons publié les passeports numériques de toute
            notre collection en une semaine. »
          </blockquote>
          <figcaption className="text-sm text-muted-foreground">
            Camille Armand - FAGUO
          </figcaption>
        </figure>
      </aside>
    </div>
  )
}

export function FormHeader({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <h1 className="text-2xl leading-[1.2] font-semibold tracking-[-0.04em]">
        {title}
      </h1>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}

export function GoogleButton() {
  return (
    <>
      <div className="flex items-center gap-2">
        <span className="h-px flex-1 bg-border" />
        <span className="text-sm text-muted-foreground">Ou continuer avec</span>
        <span className="h-px flex-1 bg-border" />
      </div>
      <button
        type="button"
        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium shadow-xs hover:bg-muted"
      >
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
          <path
            fill="#4285F4"
            d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.4 14.4a7.200 7.200 0 0 1 0-4.800V6.500H1.400a12 12 0 0 0 0 11l4-3.100Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.800c1.700 0 3.300.6 4.500 1.800l3.400-3.400A12 12 0 0 0 1.400 6.500l4 3.100C6.300 6.900 8.900 4.800 12 4.800Z"
          />
        </svg>
        Continuer avec Google
      </button>
    </>
  )
}
