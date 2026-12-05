"use client"

import { Minus, Plus, ShoppingBag, ShoppingCart } from "lucide-react"
import { useState } from "react"
import { Modal } from "./modal"
import type { Product } from "@/lib/types"
import { cn, formatRupiah, normalizeImage, sizesFor } from "@/lib/utils"

export type SizeSheetMode = "cart" | "shopee"

type SizeSheetProps = {
  product: Product | null
  mode: SizeSheetMode
  onClose: () => void
  onAddToCart: (product: Product, size: string, qty: number) => void
  onShopee: (product: Product, size: string) => void
}

export function SizeSheet({ product, mode, onClose, onAddToCart, onShopee }: SizeSheetProps) {
  return (
    <Modal open={Boolean(product)} onClose={onClose} title={mode === "cart" ? "Pilih Ukuran" : "Pilih Ukuran untuk Shopee"}>
      {product ? (
        <SizeSheetBody key={`${product.id}-${mode}`} product={product} mode={mode} onAddToCart={onAddToCart} onShopee={onShopee} />
      ) : null}
    </Modal>
  )
}

function SizeSheetBody({
  product,
  mode,
  onAddToCart,
  onShopee,
}: {
  product: Product
  mode: SizeSheetMode
  onAddToCart: SizeSheetProps["onAddToCart"]
  onShopee: SizeSheetProps["onShopee"]
}) {
  const sizes = sizesFor(product)
  const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : "")
  const [qty, setQty] = useState(1)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- sheet-hosted product image */}
        <img
          src={normalizeImage(product.image, 200)}
          alt=""
          className="size-20 shrink-0 rounded-lg bg-muted object-cover"
        />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-xs font-semibold text-muted-foreground">{product.category}</p>
          <p className="text-sm font-bold leading-snug text-pretty">{product.name}</p>
          <p className="text-base font-bold text-primary">{formatRupiah(product.price)}</p>
        </div>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">Ukuran</legend>
        <div className="flex flex-wrap gap-2">
          {sizes.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setSize(option)}
              aria-pressed={size === option}
              className={cn(
                "h-11 min-w-14 rounded-lg border px-4 text-sm font-bold transition-colors",
                size === option
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-muted text-foreground hover:border-primary/60",
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </fieldset>

      {mode === "cart" ? (
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold" id="qty-label">
            Jumlah
          </span>
          <div className="flex items-center gap-1 rounded-full bg-muted p-1" role="group" aria-labelledby="qty-label">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="flex size-9 items-center justify-center rounded-full hover:bg-border"
              aria-label="Kurangi jumlah"
            >
              <Minus className="size-4" aria-hidden="true" />
            </button>
            <span className="w-8 text-center text-sm font-bold" aria-live="polite">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(99, q + 1))}
              className="flex size-9 items-center justify-center rounded-full hover:bg-border"
              aria-label="Tambah jumlah"
            >
              <Plus className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {!size ? <p className="text-xs text-muted-foreground">Pilih ukuran terlebih dahulu.</p> : null}

      {mode === "cart" ? (
        <button
          type="button"
          disabled={!size}
          onClick={() => onAddToCart(product, size, qty)}
          className="flex h-12 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          <ShoppingCart className="size-4" aria-hidden="true" />
          Masukkan Keranjang
        </button>
      ) : (
        <button
          type="button"
          disabled={!size}
          onClick={() => onShopee(product, size)}
          className="flex h-12 items-center justify-center gap-2 rounded-lg bg-shopee text-sm font-bold text-shopee-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          <ShoppingBag className="size-4" aria-hidden="true" />
          Salin Pesanan & Lanjut Shopee
        </button>
      )}
    </div>
  )
}
