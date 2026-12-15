import type { Metadata } from "next"
import { StarsScreen } from "@/components/fan-screens"

export const metadata: Metadata = { title: "Star Roster" }

export default function StarsRoute() {
  return <StarsScreen />
}
