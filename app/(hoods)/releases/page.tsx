import type { Metadata } from "next"
import { ReleasesScreen } from "@/components/fan-screens"

export const metadata: Metadata = { title: "Upcoming Releases" }

export default function ReleasesRoute() {
  return <ReleasesScreen />
}
