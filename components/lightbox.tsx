"use client"

import { X } from "lucide-react"
import { useEffect } from "react"
import type { Product } from "@/lib/types"
import { formatRupiah, normalizeImage } from "@/lib/utils"

type LightboxProps = {
  product: Product | null
  onClose: () => void
}

export function Lightbox({ product, onClose }: LightboxProps) {
  useEffect(() => {
    if (!product) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener("keydown", onKey)
    }
  }, [product, onClose])

  if (!product) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Foto ${product.name}`}
      className="fixed inset-0 z-[60] flex flex-col bg-background"
      onClick={onClose}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{product.name}</p>
          <p className="text-sm font-semibold text-primary">{formatRupiah(product.price)}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-foreground"
          aria-label="Tutup foto"
          autoFocus
        >
          <X className="size-6" aria-hidden="true" />
        </button>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center p-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- full-resolution image from the sheet URL */}
        <img
          src={normalizeImage(product.image)}
          alt={product.name}
          className="max-h-full max-w-full object-contain"
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    </div>
  )
}
