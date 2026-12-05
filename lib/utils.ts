import type { CartItem, Product, ShopeeGroup, ShopeeLinks } from "./types"

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ")
}

export function formatRupiah(value: number) {
  return `Rp ${value.toLocaleString("id-ID")}`
}

export function parsePrice(value: string) {
  const integerPart = value.split(/[.,]00$/)[0]
  const digits = integerPart.replace(/[^\d]/g, "")
  return digits ? Number.parseInt(digits, 10) : 0
}

export function isUrl(value: string) {
  return /^https?:\/\//i.test(value.trim())
}

export function normalizeImage(url: string, width?: number) {
  const src = url.trim()
  if (!src) return src

  const driveMatch = src.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/)
  if (driveMatch) {
    return `https://lh3.googleusercontent.com/d/${driveMatch[1]}${width ? `=w${width}` : ""}`
  }

  if (src.includes("res.cloudinary.com") && src.includes("/upload/") && !src.includes("f_auto")) {
    const transform = width ? `f_auto,q_auto,w_${width}` : "f_auto,q_auto"
    return src.replace("/upload/", `/upload/${transform}/`)
  }

  return src
}

export function shopeeGroupFor(category: string): ShopeeGroup {
  const value = category.toLowerCase()
  if (value.includes("topi")) return "topi"
  if (value.includes("hoodie")) return "hoodie"
  return "kaos"
}

export const SHOPEE_GROUP_LABEL: Record<ShopeeGroup, string> = {
  kaos: "Kaos",
  topi: "Topi",
  hoodie: "Hoodie",
}

export function sizesFor(product: Product) {
  return shopeeGroupFor(product.category) === "topi"
    ? ["All Size"]
    : ["S", "M", "L", "XL", "XXL"]
}

export function shopeeNote(items: Array<{ name: string; size: string }>) {
  return items.map((item) => `Pesanan: ${item.name} - Size: ${item.size}`).join("\n")
}

export function shopeeTargets(items: CartItem[] | Product[], links: ShopeeLinks) {
  const groups = new Set<ShopeeGroup>()
  for (const item of items) {
    const product = "product" in item ? item.product : item
    groups.add(shopeeGroupFor(product.category))
  }
  return [...groups]
    .map((group) => ({ group, label: SHOPEE_GROUP_LABEL[group], url: links[group] || links.kaos }))
    .filter((target) => target.url)
}

export function normalizeWaNumber(value: string) {
  const digits = value.replace(/\D/g, "")
  if (digits.startsWith("0")) return `62${digits.slice(1)}`
  if (digits.startsWith("8")) return `62${digits}`
  return digits
}

export function generateOrderNumber() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let code = ""
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)]
  return `ORD-${code}`
}

export async function copyText(text: string) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Clipboard API can be blocked inside iframes; fall through to the legacy path.
  }
  try {
    const textarea = document.createElement("textarea")
    textarea.value = text
    textarea.setAttribute("readonly", "")
    textarea.style.position = "fixed"
    textarea.style.opacity = "0"
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand("copy")
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}
