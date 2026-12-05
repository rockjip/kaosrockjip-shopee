import { DEFAULT_CATEGORIES, DEMO_DATA } from "./demo-data"
import type { Product, StoreData } from "./types"
import { parsePrice } from "./utils"

const SHEET_NAMES = {
  config: "config",
  categories: "katagori",
  catalog: "katalog",
  shopee: "link",
  footer: "footer",
} as const

type Row = Record<string, string>

function extractSheetId(input: string) {
  const match = input.match(/\/spreadsheets\/d\/([\w-]+)/)
  return match ? match[1] : input.trim()
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ""
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (inQuotes) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (char === '"') {
        inQuotes = false
      } else {
        field += char
      }
    } else if (char === '"') {
      inQuotes = true
    } else if (char === ",") {
      row.push(field)
      field = ""
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++
      row.push(field)
      rows.push(row)
      row = []
      field = ""
    } else {
      field += char
    }
  }
  if (field || row.length) {
    row.push(field)
    rows.push(row)
  }
  return rows
}

const normKey = (value: string) => value.toLowerCase().replace(/[_\s]+/g, " ").trim()

async function fetchSheet(sheetId: string, name: string) {
  const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(name)}`
  const res = await fetch(url, { cache: "no-store" })
  if (!res.ok) throw new Error(`Sheet "${name}" gagal dimuat (${res.status})`)
  return parseCsv(await res.text()).filter((r) => r.some((cell) => cell.trim()))
}

function toRecords(rows: string[][]): Row[] {
  const [header = [], ...body] = rows
  const keys = header.map(normKey)
  return body.map((r) => Object.fromEntries(keys.map((key, i) => [key, (r[i] ?? "").trim()])))
}

function pick(row: Row, aliases: string[]) {
  for (const alias of aliases) {
    if (row[alias]) return row[alias]
  }
  for (const alias of aliases) {
    const key = Object.keys(row).find((k) => k.startsWith(alias) && row[k])
    if (key) return row[key]
  }
  return ""
}

/** Supports both horizontal (header row + 1 data row) and vertical (key | value) layouts. */
function readSettings(rows: string[][], knownKeys: string[]): Row {
  if (!rows.length) return {}
  const header = rows[0].map(normKey)
  if (knownKeys.some((key) => header.includes(key))) return toRecords(rows)[0] ?? {}
  return Object.fromEntries(rows.map((r) => [normKey(r[0] ?? ""), (r[1] ?? "").trim()]))
}

export async function getStoreData(): Promise<StoreData> {
  const sheetInput = process.env.GOOGLE_SHEET_URL ?? process.env.GOOGLE_SHEET_ID
  if (!sheetInput) return DEMO_DATA

  const sheetId = extractSheetId(sheetInput)

  try {
    const [configRows, categoryRows, catalogRows, shopeeRows, footerRows] = await Promise.all([
      fetchSheet(sheetId, SHEET_NAMES.config),
      fetchSheet(sheetId, SHEET_NAMES.categories),
      fetchSheet(sheetId, SHEET_NAMES.catalog),
      fetchSheet(sheetId, SHEET_NAMES.shopee),
      fetchSheet(sheetId, SHEET_NAMES.footer),
    ])

    const config = readSettings(configRows, ["logo", "nama toko", "no wa admin", "bonus", "cari produk"])
    const shopee = readSettings(shopeeRows, ["kategori kaos", "kategori topi", "kategori hoodie"])
    const footer = readSettings(footerRows, ["cara pesan", "icon share no wa", "icon dropshipper"])

    const products: Product[] = toRecords(catalogRows)
      .map((row, index) => ({
        id: pick(row, ["id"]) || String(index + 1),
        name: pick(row, ["nama produk", "nama", "produk"]),
        category: pick(row, ["kategori", "katagori"]),
        price: parsePrice(pick(row, ["harga", "price"])),
        image: pick(row, ["url gambar", "gambar", "url", "image"]),
      }))
      .filter((p) => p.name)

    const sheetCategories = categoryRows
      .flat()
      .map((c) => c.trim())
      .filter((c) => c && !/^(kategori|katagori|nama kategori)$/i.test(c))

    const categories = [...new Set(sheetCategories.length ? sheetCategories : DEFAULT_CATEGORIES)]
    for (const product of products) {
      if (product.category && !categories.some((c) => c.toLowerCase() === product.category.toLowerCase())) {
        categories.push(product.category)
      }
    }

    return {
      source: "sheet",
      config: {
        logo: pick(config, ["logo"]) || DEMO_DATA.config.logo,
        storeName: pick(config, ["nama toko"]) || DEMO_DATA.config.storeName,
        dropshipper: pick(config, ["dropshipper"]),
        adminWa: pick(config, ["no wa admin", "wa admin", "no wa"]),
        bonus: pick(config, ["bonus"]),
        cariProduk: pick(config, ["cari produk", "cariproduk"]),
      },
      categories,
      products,
      shopeeLinks: {
        kaos: pick(shopee, ["kategori kaos", "kaos"]),
        topi: pick(shopee, ["kategori topi", "topi"]),
        hoodie: pick(shopee, ["kategori hoodie", "hoodie"]),
      },
      footer: {
        caraPesan: pick(footer, ["cara pesan"]) || DEMO_DATA.footer.caraPesan,
        shareWa: pick(footer, ["icon share no wa", "share wa"]),
        dropshipper: pick(footer, ["icon dropshipper", "dropshipper"]),
      },
    }
  } catch (error) {
    console.error("[store] Gagal membaca Google Sheet:", error)
    return { ...DEMO_DATA, error: "Data Google Sheet belum bisa dimuat. Menampilkan data contoh." }
  }
}
