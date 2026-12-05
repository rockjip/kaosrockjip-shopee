import { getStoreData } from "@/lib/sheet"

export async function GET() {
  const data = await getStoreData()
  return Response.json(data, { headers: { "Cache-Control": "no-store" } })
}
