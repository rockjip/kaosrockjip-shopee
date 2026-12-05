"use client"

import { useCallback, useSyncExternalStore } from "react"
import type { CartItem, Product } from "@/lib/types"

const STORAGE_KEY = "rockjip-cart-v1"
const EMPTY: CartItem[] = []

let cache: CartItem[] | null = null
const listeners = new Set<() => void>()

function read(): CartItem[] {
  if (cache) return cache
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    cache = saved ? (JSON.parse(saved) as CartItem[]) : EMPTY
  } catch {
    cache = EMPTY
  }
  return cache
}

function write(next: CartItem[]) {
  cache = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage may be unavailable (private mode); keep the in-memory cart.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = null
      listener()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

function update(fn: (current: CartItem[]) => CartItem[]) {
  write(fn(read()))
}

export function useCart() {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY)

  const add = useCallback((product: Product, size: string, qty: number) => {
    update((current) => {
      const key = `${product.id}::${size}`
      const existing = current.find((item) => item.key === key)
      if (existing) {
        return current.map((item) => (item.key === key ? { ...item, qty: Math.min(item.qty + qty, 99) } : item))
      }
      return [...current, { key, product, size, qty }]
    })
  }, [])

  const updateQty = useCallback((key: string, qty: number) => {
    update((current) =>
      qty <= 0
        ? current.filter((item) => item.key !== key)
        : current.map((item) => (item.key === key ? { ...item, qty: Math.min(qty, 99) } : item)),
    )
  }, [])

  const updateSize = useCallback((key: string, size: string) => {
    update((current) => {
      const target = current.find((item) => item.key === key)
      if (!target) return current
      const newKey = `${target.product.id}::${size}`
      const merged = current.find((item) => item.key === newKey)
      if (merged && merged !== target) {
        return current
          .filter((item) => item.key !== key)
          .map((item) => (item.key === newKey ? { ...item, qty: Math.min(item.qty + target.qty, 99) } : item))
      }
      return current.map((item) => (item.key === key ? { ...item, key: newKey, size } : item))
    })
  }, [])

  const remove = useCallback((key: string) => {
    update((current) => current.filter((item) => item.key !== key))
  }, [])

  const clear = useCallback(() => write(EMPTY), [])

  const count = items.reduce((sum, item) => sum + item.qty, 0)
  const total = items.reduce((sum, item) => sum + item.qty * item.product.price, 0)

  return { items, count, total, add, updateQty, updateSize, remove, clear }
}
