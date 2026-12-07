"use client"

import { ArrowUp, Loader2, PackageSearch } from "lucide-react"
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react"
import useSWR from "swr"
import { BottomNav } from "./bottom-nav"
import { CartDrawer, type BuyerInfo } from "./cart-drawer"
import { CategoryBar, SearchBar } from "./catalog-filters"
import { InfoModal, type InfoModalState } from "./info-modal"
import { Lightbox } from "./lightbox"
import { ProductCard } from "./product-card"
import { ShopeeModal, type ShopeeModalState } from "./shopee-modal"
import { SizeSheet, type SizeSheetMode } from "./size-sheet"
import { StoreHeader } from "./store-header"
import { useCart } from "@/hooks/use-cart"
import type { Product, StoreData } from "@/lib/types"
import {
  copyText,
  generateOrderNumber,
  isUrl,
  normalizeWaNumber,
  shopeeNote,
  shopeeTargets,
} from "@/lib/utils"

const PAGE_SIZE = 20
const fetcher = (url: string) => fetch(url).then((res) => res.json() as Promise<StoreData>)

export function Storefront({ initialData }: { initialData: StoreData }) {
  const { data = initialData } = useSWR("/api/store", fetcher, {
    fallbackData: initialData,
    refreshInterval: 60_000,
    revalidateOnFocus: true,
  })
  const { config, categories, products, shopeeLinks, footer } = data

  const cart = useCart()
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("Semua")
    useEffect(() => {
    const applyCategoryFromUrl = () => {
      const hash = decodeURIComponent(window.location.hash.replace("#", "")).trim().toLowerCase()
      const params = new URLSearchParams(window.location.search)
      const queryKat = (params.get("kategori") || "").trim().toLowerCase()
      const target = hash || queryKat

      if (!target) return

      const matched = categories.find((c) => c.trim().toLowerCase() === target)
      setCategory(matched || target)
    }

    applyCategoryFromUrl()
    const timer = window.setTimeout(applyCategoryFromUrl, 300)
    window.addEventListener("hashchange", applyCategoryFromUrl)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("hashchange", applyCategoryFromUrl)
    }
  }, [categories])

const handleSelectCategory = useCallback((selected: string) => {
  setCategory(selected)
  const url = new URL(window.location.href)
  if (selected.toLowerCase() === "semua") {
    url.hash = ""
    url.searchParams.delete("kategori")
  } else {
    url.hash = encodeURIComponent(selected.toLowerCase())
  }
  window.history.replaceState(null, "", url.toString())
}, [])

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [lightbox, setLightbox] = useState<Product | null>(null)
  const [sizeSheet, setSizeSheet] = useState<{ product: Product; mode: SizeSheetMode } | null>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [shopeeModal, setShopeeModal] = useState<ShopeeModalState | null>(null)
  const [info, setInfo] = useState<InfoModalState | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)

  const deferredQuery = useDeferredValue(query)
  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase()
    return products.filter((product) => {
      const inCategory = category === "Semua" || product.category.toLowerCase() === category.toLowerCase()
      if (!inCategory) return false
      if (!q) return true
      return product.name.toLowerCase().includes(q) || product.category.toLowerCase().includes(q)
    })
  }, [products, category, deferredQuery])

  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [category, deferredQuery])

  const visibleProducts = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount])
  const hasMore = visibleCount < filtered.length

  useEffect(() => {
    if (!hasMore) return
    const el = loadMoreRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filtered.length))
        }
      },
      { rootMargin: "300px" },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, filtered.length])

  const showToast = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(null), 2200)
  }

  const adminWa = normalizeWaNumber(config.adminWa)

  const openDropshipper = (value: string) => {
    const content = value.trim() || config.dropshipper.trim()
    if (isUrl(content)) {
      window.open(content, "_blank", "noopener,noreferrer")
      return
    }
    setInfo({
      title: "Program Dropshipper",
      body:
        content ||
        `Mau jualan tanpa stok? Gabung jadi dropshipper ${config.storeName} dan dapatkan harga khusus. Hubungi Admin untuk info lengkapnya.`,
      action: adminWa
        ? {
            label: "Hubungi Admin via WhatsApp",
            href: "https://whatsapp.com" + "/send?phone=" + adminWa + "&text=" + encodeURIComponent("Halo Admin " + config.storeName + ", saya tertarik menjadi dropshipper."),
          }
        : undefined,
    })
  }

  const openBonus = () => {
    const content = config.bonus.trim()
    if (isUrl(content)) {
      window.open(content, "_blank", "noopener,noreferrer")
      return
    }
    setInfo({
      title: "Bonus",
      body: content || `Info bonus ${config.storeName} akan segera hadir. Pantau terus ya!`,
    })
  }

  const openCariProduk = () => {
    const target = config.cariProduk.trim()
    if (isUrl(target)) {
      window.open(target, "_blank", "noopener,noreferrer")
      return
    }
    const input = document.getElementById("product-search") as HTMLInputElement | null
    input?.scrollIntoView({ behavior: "smooth", block: "center" })
    input?.focus()
  }

  const shareToWhatsApp = () => {
    const waShareUrl = "https://whatsapp.com" + "/send?text=" + encodeURIComponent(message)
window.open(waShareUrl, "_blank", "noopener,noreferrer")
  }
    const handleAddToCart = (product: Product, size: string, qty: number) => {
    cart.add(product, size, qty)
    setSizeSheet(null)
    showToast(`${product.name} (${size}) masuk keranjang`)
  }

  const openShopeeFlow = async (lines: Array<{ name: string; size: string }>, targets: ShopeeModalState["targets"]) => {
    const text = shopeeNote(lines)
    const copied = await copyText(text)
    setShopeeModal({ text, copied, targets })
  }

  const handleShopeeSingle = (product: Product, size: string) => {
    setSizeSheet(null)
    void openShopeeFlow([{ name: product.name, size }], shopeeTargets([product], shopeeLinks))
  }

  const handleShopeeCart = () => {
    setCartOpen(false)
    void openShopeeFlow(
      cart.items.map((item) => ({ name: item.qty > 1 ? `${item.product.name} (x${item.qty})` : item.product.name, size: item.size })),
      shopeeTargets(cart.items, shopeeLinks),
    )
  }

  const handleWhatsApp = (buyer: BuyerInfo) => {
    if (!adminWa) {
      showToast("Nomor WA Admin belum diatur di sheet config")
      return
    }
    const detail = cart.items
      .map((item, i) => `${i + 1}. *${item.product.name}* (Qty: ${item.qty})\n   Gambar: ${item.product.image}`)
      .join("\n")
    const message = [
      `Halo Admin "${config.storeName}"`,
      "Saya ingin memesan produk berikut:",
      "",
      `*No. Order:* ${generateOrderNumber()}`,
      "",
      "*Data Pembeli:*",
      `- Nama        : ${buyer.name}`,
      `- No. HP/WA   : ${buyer.phone}`,
      `- Size/Ukuran : ${buyer.size}`,
      `- Alamat      : ${buyer.address}`,
      "",
      "*Detail Barang:*",
      detail,
      "",
     const waOrderUrl = "https://whatsapp.com" + "/send?phone=" + adminWa + "&text=" + encodeURIComponent(message)
window.open(waOrderUrl, "_blank", "noopener,noreferrer")

  }

  const openSizeForCart = useCallback((product: Product) => setSizeSheet({ product, mode: "cart" }), [])
  const openSizeForShopee = useCallback((product: Product) => setSizeSheet({ product, mode: "shopee" }), [])
  const closeSizeSheet = useCallback(() => setSizeSheet(null), [])
  const closeLightbox = useCallback(() => setLightbox(null), [])
  const closeCart = useCallback(() => setCartOpen(false), [])
  const closeShopee = useCallback(() => setShopeeModal(null), [])
  const closeInfo = useCallback(() => setInfo(null), [])

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-3 py-3">
          <StoreHeader
            logo={config.logo}
            storeName={config.storeName}
            cartCount={cart.count}
            onCartClick={() => setCartOpen(true)}
            onSearchClick={openCariProduk}
            onBonusClick={openBonus}
          />
          <SearchBar value={query} onChange={setQuery} />
          <CategoryBar categories={categories} active={category} onChange={handleSelectCategory} />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-3 pb-28 pt-4">
        {data.error ? (
          <p role="status" className="mb-4 rounded-lg border border-shopee/40 bg-shopee/10 px-3 py-2 text-sm text-foreground">
            {data.error}
          </p>
        ) : null}

        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="text-sm font-bold">{category === "Semua" ? "Semua Produk" : category}</h2>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            Menampilkan {visibleProducts.length} dari {filtered.length} produk
          </p>
        </div>

        {visibleProducts.length ? (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {visibleProducts.map((product) => (

            
                <ProductCard
                  key={product.id}
                  product={product}
                  onImageClick={setLightbox}
                  onBuy={openSizeForCart}
                  onShopee={openSizeForShopee}
                />
              ))}
            </div>

            {hasMore ? (
              <div ref={loadMoreRef} className="mt-6 flex flex-col items-center gap-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" />
                  <span>Memuat produk lainnya...</span>
                </div>
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filtered.length))}
                  className="h-10 rounded-full border border-border bg-card px-5 text-xs font-semibold text-foreground hover:bg-accent"
                >
                  Muat Lebih Banyak ({filtered.length - visibleProducts.length} tersisa)
                </button>
              </div>
            ) : filtered.length > PAGE_SIZE ? (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  <ArrowUp className="size-3.5" />
                  Kembali ke atas
                </button>
              </div>
            ) : null}
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 py-20 text-center">
            <PackageSearch className="size-10 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm text-muted-foreground">
              {query ? `Produk "${query}" tidak ditemukan.` : "Belum ada produk di kategori ini."}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("")
                setCategory("Semua")
              }}
              className="h-10 rounded-full bg-card px-5 text-sm font-semibold text-foreground"
            >
              Tampilkan semua produk
            </button>
          </div>
        )}
      </main>

      <BottomNav
        onCatalog={() => {
          setCategory("Semua")
          setVisibleCount(PAGE_SIZE)
          window.scrollTo({ top: 0, behavior: "smooth" })
        }}
        onHowToOrder={() => setInfo({ title: "Cara Pesan", body: footer.caraPesan })}
        onShare={shareToWhatsApp}
        onDropshipper={() => openDropshipper(footer.dropshipper)}
      />

      <Lightbox product={lightbox} onClose={closeLightbox} />
      <SizeSheet
        product={sizeSheet?.product ?? null}
        mode={sizeSheet?.mode ?? "cart"}
        onClose={closeSizeSheet}
        onAddToCart={handleAddToCart}
        onShopee={handleShopeeSingle}
      />
      <CartDrawer
        open={cartOpen}
        onClose={closeCart}
        items={cart.items}
        total={cart.total}
        onUpdateQty={cart.updateQty}
        onUpdateSize={cart.updateSize}
        onRemove={cart.remove}
        onCheckoutWhatsApp={handleWhatsApp}
        onCheckoutShopee={handleShopeeCart}
      />
      <ShopeeModal state={shopeeModal} onClose={closeShopee} />
      <InfoModal state={info} onClose={closeInfo} />

      {toast ? (
        <div
          role="status"
          className="fixed inset-x-3 bottom-24 z-[70] mx-auto max-w-sm rounded-lg bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground shadow-lg"
        >
          {toast}
        </div>
      ) : null}
    </>
  )
}

