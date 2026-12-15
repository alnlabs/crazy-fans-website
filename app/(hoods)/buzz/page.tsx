import type { Metadata } from "next"
import { BuzzScreen } from "@/components/fan-screens"

export const metadata: Metadata = { title: "Hood Buzz" }

export default function BuzzRoute() {
  return <BuzzScreen />
}
