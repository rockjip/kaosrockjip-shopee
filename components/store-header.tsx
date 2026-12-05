"use client"

import { Gift, Search, ShoppingCart } from "lucide-react"
import { normalizeImage } from "@/lib/utils"

type StoreHeaderProps = {
  logo: string
  storeName: string
  cartCount: number
  onCartClick: () => void
  onSearchClick: () => void
  onBonusClick: () => void
}

export function StoreHeader({ logo, storeName, cartCount, onCartClick, onSearchClick, onBonusClick }: StoreHeaderProps) {
  return (
    <div className="flex items-center gap-2 md:gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- logo can come from any host listed in the sheet */}
      <img
        src={normalizeImage(logo, 120) || "/logo.png"}
        alt={`Logo ${storeName}`}
        className="size-10 shrink-0 rounded-full border border-border bg-muted object-cover"
      />
      <h1 className="min-w-0 flex-1 truncate text-base font-extrabold tracking-tight md:text-lg">{storeName}</h1>
      <button
        type="button"
        onClick={onSearchClick}
        className="flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/20"
      >
        <Search className="size-4" aria-hidden="true" />
        <span>CariProduk</span>
      </button>
      <button
        type="button"
        onClick={onBonusClick}
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-primary transition-colors hover:bg-border"
        aria-label="Bonus"
        title="Bonus"
      >
        <Gift className="size-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onCartClick}
        className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-foreground transition-colors hover:bg-border"
        aria-label={`Keranjang, ${cartCount} item`}
      >
        <ShoppingCart className="size-5" aria-hidden="true" />
        {cartCount > 0 ? (
          <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-shopee px-1 text-[11px] font-bold leading-5 text-shopee-foreground">
            {cartCount > 99 ? "99+" : cartCount}
          </span>
        ) : null}
      </button>
    </div>
  )
}
