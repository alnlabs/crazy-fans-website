"use server"

import { cookies } from "next/headers"
import { saveProfile, toggleRoomWatchlist, viewHoodRoom, voteInRoom, publishPoll, type HoodProfile, type HoodSnapshot } from "@/lib/hood-room"
import type { FanState } from "@/lib/fan-world"
import { createClient } from "@/utils/supabase/server"

async function viewer() {
  const supabase = createClient(await cookies())
  const { data } = await supabase.auth.getUser()
  const user = data.user
  return { userId: user?.id ?? null, email: user?.email ?? "" }
}

export async function loadHoodRoom(): Promise<HoodSnapshot> {
  const { userId, email } = await viewer()
  return viewHoodRoom(userId, email)
}

export async function castHoodVote(pollId: string, optionId: string): Promise<HoodSnapshot> {
  const { userId } = await viewer()
  if (!userId) throw new Error("Sign in to vote.")
  return voteInRoom(userId, pollId, optionId)
}

export async function publishHoodPoll(poll: FanState["polls"][number]): Promise<HoodSnapshot> {
  const { userId } = await viewer()
  if (!userId) throw new Error("Sign in to publish a poll.")
  return publishPoll(userId, poll)
}

export async function saveHoodProfile(patch: Partial<HoodProfile>): Promise<HoodSnapshot> {
  const { userId, email } = await viewer()
  if (!userId) throw new Error("Sign in to save your profile.")
  return saveProfile(userId, email, patch ?? {})
}

export async function toggleHoodWatchlist(movieId: string) {
  const { userId } = await viewer()
  if (!userId) throw new Error("Sign in to use your watchlist.")
  return toggleRoomWatchlist(userId, movieId)
}
