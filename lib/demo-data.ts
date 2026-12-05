import type { StoreData } from "./types"

export const DEFAULT_CATEGORIES = [
  "Kaos Musik",
  "Kaos Adventure",
  "Kaos Anime",
  "Kaos Basket",
  "Kaos Harley Davidson",
  "Kaos Indonesia-Wisata",
  "Kaos Jeep",
  "Kaos Mobil",
  "Kaos Motor",
  "Kaos Parodi-Plesetan",
  "Kaos Racing",
  "Kaos Soccer",
  "Kaos Superhero",
  "Kaos Tokoh",
  "Kaos Travel Luar Negri",
  "Topi Musik",
  "Topi Basket",
  "Topi Indonesia",
  "Topi Jeep",
  "Topi Mobil",
  "Topi Racing",
  "Topi Superhero",
  "Hoodie MusikBand",
  "Hoodie Superhero",
]

export const DEMO_DATA: StoreData = {
  source: "demo",
  config: {
    logo: "/logo.png",
    storeName: "Gudang Kaos Rockjip",
    dropshipper: "",
    adminWa: "6281234567890",
    bonus: "",
    cariProduk: "",
  },
  categories: DEFAULT_CATEGORIES,
  products: [
    { id: "1", name: "Kaos Rock N Roll Flame", category: "Kaos Musik", price: 85000, image: "/products/kaos-rock-1.png" },
    { id: "2", name: "Kaos Guitar Hero Stencil", category: "Kaos Musik", price: 85000, image: "/products/kaos-rock-2.png" },
    { id: "3", name: "Kaos Mountain Adventure", category: "Kaos Adventure", price: 85000, image: "/products/kaos-adventure.png" },
    { id: "4", name: "Kaos Chopper Eagle", category: "Kaos Motor", price: 90000, image: "/products/kaos-motor.png" },
    { id: "5", name: "Topi Trucker Skull Guitar", category: "Topi Musik", price: 65000, image: "/products/topi-musik.png" },
    { id: "6", name: "Hoodie Thunder Skull", category: "Hoodie MusikBand", price: 185000, image: "/products/hoodie-band.png" },
  ],
  shopeeLinks: {
    kaos: "https://shopee.co.id/",
    topi: "https://shopee.co.id/",
    hoodie: "https://shopee.co.id/",
  },
  footer: {
    caraPesan:
      "1. Pilih produk di katalog.\n2. Klik \"Beli\", pilih ukuran, lalu masukkan ke keranjang.\n3. Buka keranjang, isi Nama, No. HP/WA, dan Alamat.\n4. Klik \"Pesan via WhatsApp\" untuk order langsung ke Admin, atau \"Checkout Shopee\" untuk belanja lewat Shopee.\n5. Untuk Shopee: tempel (paste) catatan pesanan yang sudah disalin otomatis ke kolom Catatan saat checkout.",
    shareWa: "",
    dropshipper: "",
  },
}
