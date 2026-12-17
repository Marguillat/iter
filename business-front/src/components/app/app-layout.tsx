"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Bell,
  ChevronDown,
  ChevronsUpDown,
  CircleHelp,
  CreditCard,
  House,
  Menu,
  PanelLeft,
  Search,
  Settings,
  Tag,
} from "lucide-react"

import { IterLogo } from "@/components/iter-logo"
import { Button } from "@/components/ui/button"
import { mockUser } from "@/data/mock"
import { cn } from "@/lib/utils"

const groups = [
  {
    label: "GENERAL",
    items: [
      { to: "/dashboard", label: "Dashboard", icon: House },
      { to: "/products", label: "Produits", icon: Tag },
    ],
  },
  {
    label: "TOOLS",
    items: [
      { to: "/billing", label: "Facturation", icon: CreditCard },
      { to: "/settings", label: "Paramètres", icon: Settings },
      { to: "/help", label: "Help", icon: CircleHelp },
    ],
  },
]

function Avatar() {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold">
      {mockUser.initials}
    </span>
  )
}

function AppSidebar({
  collapsed,
  onToggle,
  onNavigate,
}: {
  collapsed: boolean
  onToggle?: () => void
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  return (
    <div className="flex h-full flex-col border-r bg-sidebar">
      <div
        className={cn(
          "flex items-center p-4",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        {!collapsed && <IterLogo />}
        {onToggle && (
          <Button
            variant="ghost"
            size="icon-lg"
            onClick={onToggle}
            aria-label="Basculer la barre latérale"
          >
            <PanelLeft />
          </Button>
        )}
      </div>
      <nav className="flex flex-1 flex-col gap-2 overflow-y-auto px-2 py-4">
        {groups.map((group) => (
          <div key={group.label} className="flex flex-col pb-2">
            {!collapsed && (
              <p className="px-3 py-2 text-xs font-semibold text-muted-foreground">
                {group.label}
              </p>
            )}
            <ul className="flex flex-col gap-1">
              {group.items.map(({ to, label, icon: Icon }) => {
                // Meme regle que NavLink : actif sur la route et ses sous-routes.
                const isActive =
                  pathname === to || pathname.startsWith(`${to}/`)
                return (
                  <li key={to}>
                    <Link
                      href={to}
                      title={collapsed ? label : undefined}
                      onClick={onNavigate}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex h-8 items-center gap-2 rounded-md px-3 text-sm text-[#404040] transition-colors hover:bg-sidebar-accent",
                        collapsed && "justify-center px-0",
                        isActive && "bg-sidebar-accent"
                      )}
                    >
                      <Icon className="size-4 shrink-0" />
                      {!collapsed && <span className="truncate">{label}</span>}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t px-2 pt-2 pb-4">
        <div
          className={cn(
            "flex items-center gap-2 rounded-md p-2",
            collapsed && "justify-center"
          )}
        >
          <Avatar />
          {!collapsed && (
            <>
              <span className="flex-1 truncate text-sm font-medium text-[#404040]">
                {mockUser.name}
              </span>
              <ChevronsUpDown className="size-4 text-muted-foreground" />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function SiteHeader({ onMenu }: { onMenu: () => void }) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  return (
    <header className="flex items-center justify-between gap-4 border-b bg-background px-4 py-4 sm:px-8">
      <div className="flex flex-1 items-center gap-2">
        <Button
          variant="ghost"
          size="icon-lg"
          className="md:hidden"
          onClick={onMenu}
          aria-label="Ouvrir le menu"
        >
          <Menu />
        </Button>
        <form
          className="flex h-9 w-full max-w-[324px] items-center gap-2 rounded-lg border bg-background px-3 shadow-xs"
          onSubmit={(e) => {
            e.preventDefault()
            router.push(`/products?q=${encodeURIComponent(query)}`)
          }}
        >
          <Search className="size-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </form>
      </div>
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon-lg" aria-label="Notifications">
          <Bell />
        </Button>
        <span className="hidden h-6 w-px bg-border sm:block" />
        <div className="hidden items-center gap-2 px-2 py-1 sm:flex">
          <Avatar />
          <div className="flex flex-col">
            <span className="text-sm leading-5 font-medium">
              {mockUser.name}
            </span>
            <span className="text-xs leading-4 text-muted-foreground">
              {mockUser.email}
            </span>
          </div>
          <ChevronDown className="size-4" />
        </div>
      </div>
    </header>
  )
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex h-svh bg-background">
      <div
        className={cn(
          "hidden shrink-0 transition-[width] duration-200 md:block",
          collapsed ? "w-16" : "w-[227px]"
        )}
      >
        <AppSidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((c) => !c)}
        />
      </div>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[227px]">
            <AppSidebar
              collapsed={false}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <SiteHeader onMenu={() => setMobileOpen(true)} />
        <main className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 sm:p-8 *:shrink-0">
          {children}
        </main>
      </div>
    </div>
  )
}
