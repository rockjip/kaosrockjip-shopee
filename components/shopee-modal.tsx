"use client"

import { CircleCheck, ClipboardCopy, ExternalLink } from "lucide-react"
import { useState } from "react"
import { Modal } from "./modal"
import { copyText } from "@/lib/utils"

export type ShopeeModalState = {
  text: string
  copied: boolean
  targets: Array<{ label: string; url: string }>
}

type ShopeeModalProps = {
  state: ShopeeModalState | null
  onClose: () => void
}

export function ShopeeModal({ state, onClose }: ShopeeModalProps) {
  const [recopied, setRecopied] = useState(false)
  const copied = Boolean(state?.copied) || recopied

  const handleClose = () => {
    setRecopied(false)
    onClose()
  }

  return (
    <Modal open={Boolean(state)} onClose={handleClose} title="Checkout di Shopee">
      {state ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3 rounded-lg bg-primary/10 p-3 text-primary">
            <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <p className="text-sm font-semibold leading-relaxed">
              {copied
                ? "Nama produk dan ukuran telah disalin! Silakan Paste (Tempel) di kolom Catatan saat checkout di Shopee."
                : "Salin teks di bawah, lalu Paste (Tempel) di kolom Catatan saat checkout di Shopee."}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold text-muted-foreground">Teks catatan pesanan:</p>
            <pre className="whitespace-pre-wrap break-words rounded-lg border border-border bg-muted p-3 font-mono text-sm leading-relaxed">
              {state.text}
            </pre>
            <button
              type="button"
              onClick={async () => setRecopied(await copyText(state.text))}
              className="flex h-10 items-center justify-center gap-2 rounded-lg border border-border text-sm font-semibold text-foreground hover:bg-muted"
            >
              <ClipboardCopy className="size-4" aria-hidden="true" />
              {recopied ? "Tersalin!" : "Salin Ulang"}
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {state.targets.length ? (
              state.targets.map((target) => (
                <a
                  key={target.url + target.label}
                  href={target.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 items-center justify-center gap-2 rounded-lg bg-shopee text-sm font-bold text-shopee-foreground transition-opacity hover:opacity-90"
                >
                  {state.targets.length > 1 ? `Lanjut ke Shopee (${target.label})` : "Lanjut ke Shopee"}
                  <ExternalLink className="size-4" aria-hidden="true" />
                </a>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Link Shopee belum diatur di sheet &quot;link shopee&quot;.</p>
            )}
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
