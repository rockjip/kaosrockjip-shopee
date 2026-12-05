"use client"

import { ExternalLink } from "lucide-react"
import { Modal } from "./modal"

export type InfoModalState = {
  title: string
  body: string
  action?: { label: string; href: string }
}

export function InfoModal({ state, onClose }: { state: InfoModalState | null; onClose: () => void }) {
  return (
    <Modal
      open={Boolean(state)}
      onClose={onClose}
      title={state?.title ?? ""}
      footer={
        state?.action ? (
          <a
            href={state.action.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
          >
            {state.action.label}
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        ) : null
      }
    >
      <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{state?.body}</p>
    </Modal>
  )
}
