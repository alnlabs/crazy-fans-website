import { Suspense } from "react"
import { FanApp } from "@/components/fan-app"
import { loadHoodRoom } from "@/lib/actions/hoods"

export default function HoodsLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="px-6 py-10 text-sm text-gray-400">Loading the live room…</p>}>
      <HoodsRoom>{children}</HoodsRoom>
    </Suspense>
  )
}

async function HoodsRoom({ children }: { children: React.ReactNode }) {
  const room = await loadHoodRoom()
  return <FanApp initial={room}>{children}</FanApp>
}
