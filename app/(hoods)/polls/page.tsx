import type { Metadata } from "next"
import { PollsScreen } from "@/components/fan-screens"

export const metadata: Metadata = { title: "Live Hood Polls" }

export default function PollsRoute() {
  return <PollsScreen />
}
