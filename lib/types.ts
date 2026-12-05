export type Product = {
  id: string
  name: string
  category: string
  price: number
  image: string
}

export type StoreConfig = {
  logo: string
  storeName: string
  dropshipper: string
  adminWa: string
  bonus: string
  cariProduk: string
}

export type ShopeeLinks = {
  kaos: string
  topi: string
  hoodie: string
}

export type ShopeeGroup = keyof ShopeeLinks

export type FooterInfo = {
  caraPesan: string
  shareWa: string
  dropshipper: string
}

export type StoreData = {
  config: StoreConfig
  categories: string[]
  products: Product[]
  shopeeLinks: ShopeeLinks
  footer: FooterInfo
  source: "sheet" | "demo"
  error?: string
}

export type CartItem = {
  key: string
  product: Product
  size: string
  qty: number
}
