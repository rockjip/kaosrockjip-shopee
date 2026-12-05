"use client"

import { BookOpen, Share2, Store, Truck } from "lucide-react"
import { cn } from "@/lib/utils"

type BottomNavProps = {
  onCatalog: () => void
  onHowToOrder: () => void
  onShare: () => void
  onDropshipper: () => void
}

export function BottomNav({ onCatalog, onHowToOrder, onShare, onDropshipper }: BottomNavProps) {
  const items = [
    { label: "Katalog", icon: Store, onClick: onCatalog, active: true },
    { label: "Cara Pesan", icon: BookOpen, onClick: onHowToOrder },
    { label: "Share WA", icon: Share2, onClick: onShare },
    { label: "Dropshipper", icon: Truck, onClick: onDropshipper },
  ]

  return (
    <nav
      aria-label="Menu utama"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto grid max-w-3xl grid-cols-4">
        {items.map(({ label, icon: Icon, onClick, active }) => (
          <li key={label}>
            <button
              type="button"
              onClick={onClick}
              className={cn(
                "flex h-16 w-full flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors",
                active ? "text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
              {label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
