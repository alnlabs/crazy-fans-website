import { mkdir, readFile, rename, writeFile } from "node:fs/promises"
import path from "node:path"
import { runtimeDataDir } from "@/lib/data-dir"
import {
  CLASH_A,
  FEMALE_STARS,
  MALE_STARS,
  MOVIES,
  NEWS_ITEMS,
  createDefaultState,
  type FanState,
  type FavKey,
} from "@/lib/fan-world"

export type HoodMovie = { id: string; title: string; hood: string; window: string; format: string; hype: number }
export type HoodStar = { id: string; name: string; hood: string; role: string; rating: number; hype?: string }
export type HoodNews = { id: string; tag: string; hood: string; title: string; summary: string }

export type HoodProfile = {
  email: string
  fullName: string
  city: string
  ageGroup: string
  bio: string
  primaryHood: string
  alternateHood: string
  handle: string
  starLineup: FanState["starLineup"]
  favourites: FanState["favourites"]
  clashPick: string
  watchlist: string[]
  onboarded: boolean
  createdAt: string
}

type VoteRow = { pollId: string; optionId: string; userId: string }

type Room = {
  version: 1
  movies: HoodMovie[]
  maleStars: HoodStar[]
  femaleStars: HoodStar[]
  news: HoodNews[]
  polls: FanState["polls"]
  votes: VoteRow[]
  profiles: Record<string, HoodProfile>
}

export type HoodSnapshot = {
  movies: HoodMovie[]
  maleStars: HoodStar[]
  femaleStars: HoodStar[]
  news: HoodNews[]
  polls: FanState["polls"]
  me: HoodProfile | null
  userVotes: Record<string, string>
  userId: string | null
  email: string
}

let chain: Promise<unknown> = Promise.resolve()

function roomFile() {
  return path.join(runtimeDataDir(), "hoods.json")
}

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = chain.then(task, task)
  chain = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

function seedRoom(): Room {
  const starter = createDefaultState()
  return {
    version: 1,
    movies: MOVIES.map((movie) => ({ ...movie })),
    maleStars: MALE_STARS.map((star) => ({ ...star })),
    femaleStars: FEMALE_STARS.map((star) => ({ id: star.id, name: star.name, hood: star.hood, role: star.role, rating: star.rating })),
    news: NEWS_ITEMS.map((item) => ({ ...item })),
    polls: starter.polls.map((poll) => ({
      ...poll,
      options: poll.options.map((option) => ({ ...option })),
    })),
    votes: [],
    profiles: {},
  }
}

async function readRoom(): Promise<Room> {
  try {
    const raw = await readFile(/*turbopackIgnore: true*/ roomFile(), "utf8")
    const parsed = JSON.parse(raw) as Room
    if (parsed.version !== 1 || !Array.isArray(parsed.polls) || !Array.isArray(parsed.movies)) return seedRoom()
    return parsed
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      if (error instanceof SyntaxError) return seedRoom()
      throw error
    }
    const room = seedRoom()
    await writeRoom(room)
    return room
  }
}

async function writeRoom(room: Room) {
  const file = roomFile()
  await mkdir(/*turbopackIgnore: true*/ path.dirname(file), { recursive: true })
  const tmp = `${file}.${process.pid}.tmp`
  await writeFile(/*turbopackIgnore: true*/ tmp, JSON.stringify(room), "utf8")
  await rename(/*turbopackIgnore: true*/ tmp, file)
}

function publicPolls(room: Room): FanState["polls"] {
  return room.polls.map((poll) => ({
    ...poll,
    options: poll.options.map((option) => ({
      ...option,
      votes: option.votes + room.votes.filter((vote) => vote.pollId === poll.id && vote.optionId === option.id).length,
    })),
  }))
}

function snapshot(room: Room, userId: string | null, email: string): HoodSnapshot {
  const profile = userId ? room.profiles[userId] ?? null : null
  const userVotes: Record<string, string> = {}
  if (userId) {
    for (const vote of room.votes) {
      if (vote.userId === userId) userVotes[vote.pollId] = vote.optionId
    }
  }
  return {
    movies: room.movies,
    maleStars: room.maleStars,
    femaleStars: room.femaleStars,
    news: room.news,
    polls: publicPolls(room),
    me: profile,
    userVotes,
    userId,
    email,
  }
}

export function blankProfile(email: string): HoodProfile {
  const starter = createDefaultState()
  return {
    email,
    fullName: starter.personal.fullName,
    city: starter.personal.city,
    ageGroup: starter.personal.ageGroup,
    bio: starter.personal.bio,
    primaryHood: starter.primaryHood,
    alternateHood: starter.alternateHood,
    handle: starter.handle,
    starLineup: { ...starter.starLineup },
    favourites: structuredClone(starter.favourites),
    clashPick: CLASH_A,
    watchlist: [],
    onboarded: false,
    createdAt: new Date().toISOString().slice(0, 10),
  }
}

export function viewHoodRoom(userId: string | null, email: string) {
  return enqueue(async () => snapshot(await readRoom(), userId, email))
}

export function voteInRoom(userId: string, pollId: string, optionId: string) {
  return enqueue(async () => {
    const room = await readRoom()
    const poll = room.polls.find((item) => item.id === pollId)
    const option = poll?.options.find((item) => item.id === optionId)
    if (!poll || !option) throw new Error("That poll is not in the room.")
    if (room.votes.some((vote) => vote.pollId === pollId && vote.userId === userId)) {
      throw new Error("You already voted in this poll.")
    }
    room.votes.push({ pollId, optionId, userId })
    await writeRoom(room)
    return snapshot(room, userId, room.profiles[userId]?.email ?? "")
  })
}

export function publishPoll(userId: string, poll: FanState["polls"][number]) {
  return enqueue(async () => {
    const room = await readRoom()
    room.polls.unshift({
      ...poll,
      options: poll.options.map((option) => ({ ...option, votes: 0 })),
    })
    await writeRoom(room)
    return snapshot(room, userId, room.profiles[userId]?.email ?? "")
  })
}

export function saveProfile(userId: string, email: string, patch: Partial<HoodProfile>) {
  return enqueue(async () => {
    const room = await readRoom()
    const current = room.profiles[userId] ?? blankProfile(email)
    room.profiles[userId] = {
      ...current,
      ...patch,
      email: email || current.email,
      starLineup: patch.starLineup ? { ...patch.starLineup } : current.starLineup,
      favourites: patch.favourites ? structuredClone(patch.favourites) : current.favourites,
      watchlist: patch.watchlist ? [...patch.watchlist] : current.watchlist,
    }
    await writeRoom(room)
    return snapshot(room, userId, email)
  })
}

export function toggleRoomWatchlist(userId: string, movieId: string) {
  return enqueue(async () => {
    const room = await readRoom()
    const profile = room.profiles[userId] ?? blankProfile("")
    room.profiles[userId] = profile
    const movie = room.movies.find((item) => item.id === movieId)
    if (!movie) throw new Error("That release is not in the room.")
    const watchlist = profile.watchlist.includes(movieId)
      ? profile.watchlist.filter((id) => id !== movieId)
      : [...profile.watchlist, movieId]
    profile.watchlist = watchlist
    await writeRoom(room)
    return { snapshot: snapshot(room, userId, profile.email), saved: watchlist.includes(movieId), title: movie.title }
  })
}

export type { FavKey }
