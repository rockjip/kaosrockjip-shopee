import { Suspense } from "react"
import { Storefront } from "@/components/storefront"
import { StorefrontSkeleton } from "@/components/storefront-skeleton"
import { getStoreData } from "@/lib/sheet"

async function StorefrontLoader() {
  const data = await getStoreData()
  return <Storefront initialData={data} />
}

export default function Page() {
  return (
    <Suspense fallback={<StorefrontSkeleton />}>
      <StorefrontLoader />
    </Suspense>
  )
}
