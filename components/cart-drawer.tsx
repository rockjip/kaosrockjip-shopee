"use client"

import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react"
import { useState } from "react"
import { Modal } from "./modal"
import type { CartItem } from "@/lib/types"
import { formatRupiah, normalizeImage, sizesFor } from "@/lib/utils"

export type BuyerInfo = {
  name: string
  phone: string
  size: string
  address: string
}

type CartDrawerProps = {
  open: boolean
  onClose: () => void
  items: CartItem[]
  total: number
  onUpdateQty: (key: string, qty: number) => void
  onUpdateSize: (key: string, size: string) => void
  onRemove: (key: string) => void
  onCheckoutWhatsApp: (buyer: BuyerInfo) => void
  onCheckoutShopee: () => void
}

const inputClass =
  "h-11 w-full rounded-lg border border-border bg-muted px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"

export function CartDrawer({
  open,
  onClose,
  items,
  total,
  onUpdateQty,
  onUpdateSize,
  onRemove,
  onCheckoutWhatsApp,
  onCheckoutShopee,
}: CartDrawerProps) {
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [sizeOverride, setSizeOverride] = useState<string | null>(null)

  const derivedSize = items.map((item) => item.size).join(", ")
  const size = sizeOverride ?? derivedSize

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onCheckoutWhatsApp({ name: name.trim(), phone: phone.trim(), size: size.trim(), address: address.trim() })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      variant="drawer"
      title={`Keranjang (${items.reduce((s, i) => s + i.qty, 0)})`}
      footer={
        items.length ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="text-lg font-extrabold text-primary">{formatRupiah(total)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="submit"
                form="checkout-form"
                className="flex h-12 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
              >
                <WhatsAppIcon />
                Pesan via WA
              </button>
              <button
                type="button"
                onClick={onCheckoutShopee}
                className="flex h-12 items-center justify-center gap-2 rounded-lg bg-shopee text-sm font-bold text-shopee-foreground transition-opacity hover:opacity-90"
              >
                <ShoppingBag className="size-4" aria-hidden="true" />
                Checkout Shopee
              </button>
            </div>
          </div>
        ) : null
      }
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <ShoppingBag className="size-10 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">Keranjang masih kosong. Yuk pilih kaos favoritmu!</p>
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground"
          >
            Lihat Katalog
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <ul className="flex flex-col gap-3">
            {items.map((item) => (
              <li key={item.key} className="flex gap-3 rounded-lg border border-border bg-background/40 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- sheet-hosted product image */}
                <img
                  src={normalizeImage(item.product.image, 200)}
                  alt=""
                  className="size-20 shrink-0 rounded-md bg-muted object-cover"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="line-clamp-2 text-sm font-bold leading-snug">{item.product.name}</p>
                    <button
                      type="button"
                      onClick={() => onRemove(item.key)}
                      className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-shopee"
                      aria-label={`Hapus ${item.product.name}`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="sr-only" htmlFor={`size-${item.key}`}>
                      Ukuran {item.product.name}
                    </label>
                    <select
                      id={`size-${item.key}`}
                      value={item.size}
                      onChange={(e) => onUpdateSize(item.key, e.target.value)}
                      className="h-9 rounded-md border border-border bg-muted px-2 text-sm font-semibold text-foreground"
                    >
                      {sizesFor(item.product).map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-1 rounded-full bg-muted p-0.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, item.qty - 1)}
                        className="flex size-8 items-center justify-center rounded-full hover:bg-border"
                        aria-label="Kurangi jumlah"
                      >
                        <Minus className="size-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, item.qty + 1)}
                        className="flex size-8 items-center justify-center rounded-full hover:bg-border"
                        aria-label="Tambah jumlah"
                      >
                        <Plus className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-primary">{formatRupiah(item.product.price * item.qty)}</p>
                </div>
              </li>
            ))}
          </ul>

          <form id="checkout-form" onSubmit={handleSubmit} className="flex flex-col gap-3">
            <h3 className="text-sm font-bold">Data Pembeli</h3>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="buyer-name" className="text-xs font-semibold text-muted-foreground">
                Nama
              </label>
              <input id="buyer-name" required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputClass} placeholder="Nama lengkap" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="buyer-phone" className="text-xs font-semibold text-muted-foreground">
                No. HP/WA
              </label>
              <input
                id="buyer-phone"
                required
                type="tel"
                inputMode="tel"
                pattern="[0-9+\-\s]{8,}"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                className={inputClass}
                placeholder="08xxxxxxxxxx"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="buyer-size" className="text-xs font-semibold text-muted-foreground">
                Size/Ukuran
              </label>
              <input id="buyer-size" required value={size} onChange={(e) => setSizeOverride(e.target.value)} className={inputClass} placeholder="Contoh: L" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="buyer-address" className="text-xs font-semibold text-muted-foreground">
                Alamat
              </label>
              <textarea
                id="buyer-address"
                required
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                autoComplete="street-address"
                className={`${inputClass} h-auto py-2 leading-relaxed`}
                placeholder="Alamat lengkap, kecamatan, kota, kode pos"
              />
            </div>
          </form>
        </div>
      )}
    </Modal>
  )
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.04 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.42 9.42 0 0 1-1.45-5.03c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.89.99 6.67 2.77a9.38 9.38 0 0 1 2.76 6.68c0 5.2-4.24 9.44-9.44 9.44m8.04-17.48A11.3 11.3 0 0 0 12.04.7C5.77.7.67 5.8.67 12.06c0 2 .52 3.96 1.52 5.68L.57 23.7l6.1-1.6a11.33 11.33 0 0 0 5.37 1.37h.01c6.26 0 11.36-5.1 11.37-11.37 0-3.03-1.18-5.89-3.33-8.03" />
    </svg>
  )
}
