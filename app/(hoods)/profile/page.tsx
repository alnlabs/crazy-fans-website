import type { Metadata } from "next"
import { ProfileScreen } from "@/components/fan-screens"

export const metadata: Metadata = { title: "Fan Profile" }

export default function ProfileRoute() {
  return <ProfileScreen />
}
