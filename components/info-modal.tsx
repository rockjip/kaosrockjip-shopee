"use client"

import { X } from "lucide-react"
import { isUrl } from "@/lib/utils"

export interface InfoModalState {
  title: string
  body: string
  action?: {
    label: string
    href: string
  }
}

export function InfoModal({ state, onClose }: { state: InfoModalState | null; onClose: () => void }) {
  if (!state) return null

  const trimmedBody = state.body.trim()
  const isImageLink =
    isUrl(trimmedBody) &&
    (/\.(jpg|jpeg|png|webp|gif|svg)(\?.*)?$/i.test(trimmedBody) || trimmedBody.includes("https://cloudinary.com"))

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 id="info-modal-title" className="text-base font-bold">
            {state.title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex size-8 items-center justify-center rounded-full bg-secondary text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        {isImageLink ? (
          <div className="overflow-hidden rounded-xl border border-border bg-background">
            <img src={trimmedBody} alt={state.title} className="h-auto w-full object-contain" />
          </div>
        ) : (
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{state.body}</p>
        )}

        {state.action ? (
          <a
            href={state.action.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex h-11 w-full items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            {state.action.label}
          </a>
        ) : null}
      </div>
    </div>
  )
}
