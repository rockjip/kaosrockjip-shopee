"use client"

import { ShoppingBag, ShoppingCart } from "lucide-react"
import type { Product } from "@/lib/types"
import { formatRupiah, normalizeImage } from "@/lib/utils"

type ProductCardProps = {
  product: Product
  onImageClick: (product: Product) => void
  onBuy: (product: Product) => void
  onShopee: (product: Product) => void
}

export function ProductCard({ product, onImageClick, onBuy, onShopee }: ProductCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-border bg-card">
      <button
        type="button"
        onClick={() => onImageClick(product)}
        className="relative block aspect-[5/6] w-full overflow-hidden bg-muted"
        aria-label={`Lihat foto ${product.name} layar penuh`}
      >
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- images come from arbitrary hosts in the sheet (Cloudinary, Drive, etc.)
          <img
            src={normalizeImage(product.image, 500)}
            alt={product.name}
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 hover:scale-105"
          />
        ) : null}
        {product.category ? (
          <span className="absolute left-2 top-2 max-w-[calc(100%-1rem)] truncate rounded-full bg-background/85 px-2.5 py-1 text-[11px] font-semibold text-primary backdrop-blur">
            {product.category}
          </span>
        ) : null}
      </button>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-snug text-pretty">{product.name}</h3>
        <p className="text-base font-bold text-primary">{formatRupiah(product.price)}</p>
        <div className="mt-auto grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onBuy(product)}
            className="flex h-10 items-center justify-center gap-1.5 rounded-lg bg-primary text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            Beli
          </button>
          <button
            type="button"
            onClick={() => onShopee(product)}
            className="flex h-10 items-center justify-center gap-1.5 rounded-lg bg-shopee text-sm font-bold text-shopee-foreground transition-opacity hover:opacity-90"
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            Shopee
          </button>
        </div>
      </div>
    </article>
  )
}
