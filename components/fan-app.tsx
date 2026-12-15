"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react"
import { castHoodVote, loadHoodRoom, publishHoodPoll, saveHoodProfile, toggleHoodWatchlist } from "@/lib/actions/hoods"
import type { HoodMovie, HoodNews, HoodSnapshot, HoodStar } from "@/lib/hood-room"
import {
  CLASH_A,
  CLASH_B,
  FAV_CATEGORIES,
  HOODS,
  createDefaultState,
  type FanState,
  type FavKey,
  type PageId,
  type Poll,
} from "@/lib/fan-world"
import { createClient } from "@/utils/supabase/client"

const NAV: { id: PageId; href: string; label: string }[] = [
  { id: "home", href: "/", label: "Hub" },
  { id: "polls", href: "/polls", label: "Polls" },
  { id: "movies", href: "/releases", label: "Releases" },
  { id: "cast", href: "/stars", label: "Stars" },
  { id: "news", href: "/buzz", label: "Buzz" },
  { id: "profile", href: "/profile", label: "Profile" },
]

function pageFromPath(path: string): PageId {
  if (path.startsWith("/polls")) return "polls"
  if (path.startsWith("/releases")) return "movies"
  if (path.startsWith("/stars")) return "cast"
  if (path.startsWith("/buzz")) return "news"
  if (path.startsWith("/profile")) return "profile"
  return "home"
}

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-borderSubtle bg-obsidian px-3.5 py-2.5 text-sm text-white focus:border-goldAccent focus:outline-none"

type ModalId = "signup" | "personal" | "onboarding" | null

function dotClass(done: boolean) {
  return done
    ? "inline-flex h-4 w-4 items-center justify-center rounded-full bg-goldAccent text-[10px] font-extrabold text-obsidian"
    : "inline-flex h-4 w-4 items-center justify-center rounded-full bg-surfaceElevated text-[10px] font-bold text-gray-400"
}

type FanCatalog = {
  movies: HoodMovie[]
  maleStars: HoodStar[]
  femaleStars: HoodStar[]
  news: HoodNews[]
}

function applySnapshot(data: HoodSnapshot, current: FanState): FanState {
  const me = data.me
  return {
    ...current,
    polls: data.polls,
    userVotes: data.userVotes,
    watchlist: me?.watchlist ?? [],
    account: { email: data.email || current.account.email, createdAt: me?.createdAt || current.account.createdAt },
    ...(me
      ? {
          clashPick: me.clashPick,
          primaryHood: me.primaryHood,
          alternateHood: me.alternateHood,
          handle: me.handle,
          starLineup: me.starLineup,
          favourites: me.favourites,
          onboarded: me.onboarded,
          personal: { fullName: me.fullName, city: me.city, ageGroup: me.ageGroup, bio: me.bio },
        }
      : { onboarded: data.userId ? current.onboarded : false }),
  }
}

type FanApi = {
  state: FanState
  catalog: FanCatalog
  setClashPick: (title: string) => void
  votePoll: (pollId: string, optionId: string) => void
  createCustomPoll: (event: FormEvent<HTMLFormElement>) => void
  updateFilter: (key: "hood" | "search", value: string) => void
  toggleWatchlist: (movieId: string) => void
  openOnboarding: (step?: number) => void
  copyProfileJson: () => Promise<void>
  resetDemoData: () => void
  updateFavRank: (category: FavKey, rankKey: "first" | "second", value: string) => void
  addCustomFavouriteItem: (category: FavKey) => void
  removeCustomFavouriteItem: (category: FavKey, index: number) => void
}

const FanContext = createContext<FanApi | null>(null)

export function useFan() {
  const value = useContext(FanContext)
  if (!value) throw new Error("Fan screens must render inside the hoods layout.")
  return value
}

function choiceOptions(choices: readonly string[], selected: string) {
  const known = choices.includes(selected)
  return (
    <>
      {choices.map((choice) => (
        <option key={choice} value={choice}>
          {choice}
        </option>
      ))}
      {known ? null : <option value={selected}>{selected}</option>}
    </>
  )
}

export function FanApp({ children, initial }: { children: ReactNode; initial: HoodSnapshot }) {
  const pathname = usePathname()
  const page = pageFromPath(pathname)
  const [state, setState] = useState<FanState>(() => applySnapshot(initial, createDefaultState()))
  const [modal, setModal] = useState<ModalId>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [handleDraft, setHandleDraft] = useState(initial.me?.handle ?? createDefaultState().handle)
  const [lineup, setLineup] = useState(initial.me?.starLineup ?? createDefaultState().starLineup)
  const [catalog, setCatalog] = useState<FanCatalog>({
    movies: initial.movies,
    maleStars: initial.maleStars,
    femaleStars: initial.femaleStars,
    news: initial.news,
  })
  const [userId, setUserId] = useState<string | null>(initial.userId)
  const [accountMode, setAccountMode] = useState<"signup" | "signin">("signup")
  const toastTimer = useRef<number | null>(null)
  const userIdRef = useRef<string | null>(initial.userId)

  function rememberRoom(data: HoodSnapshot) {
    userIdRef.current = data.userId
    setUserId(data.userId)
    setCatalog({ movies: data.movies, maleStars: data.maleStars, femaleStars: data.femaleStars, news: data.news })
    setState((current) => applySnapshot(data, current))
    if (data.me) {
      setHandleDraft(data.me.handle)
      setLineup(data.me.starLineup)
    }
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setModal(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  function requireAccount() {
    if (userIdRef.current) return true
    setAccountMode("signup")
    setModal("signup")
    showToast("Sign in to save this on your account.")
    return false
  }

  function showToast(message: string) {
    setToast(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2600)
  }

  function openOnboarding(step = 0) {
    setHandleDraft(state.handle)
    setLineup(state.starLineup)
    setState((current) => ({
      ...current,
      onboardingStep: step,
      tempHood: current.primaryHood || "Tollywood",
      tempAltHood: current.alternateHood || "Kollywood",
    }))
    setModal("onboarding")
  }

  function setPrimaryHood(hoodId: string) {
    setState((current) => {
      let alt = current.tempAltHood
      if (alt === hoodId) alt = HOODS.find((hood) => hood.id !== hoodId)?.id ?? alt
      return { ...current, tempHood: hoodId, tempAltHood: alt }
    })
  }

  async function saveOnboardingStep0() {
    if (!requireAccount()) return
    const altSelect = document.getElementById("onboardAltHood") as HTMLSelectElement | null
    const raw = handleDraft.trim()
    const handle = raw ? (raw.startsWith("@") ? raw : `@${raw}`) : state.handle
    const primaryHood = state.tempHood || "Tollywood"
    const alternateHood = altSelect?.value || "Kollywood"
    setLineup(state.starLineup)
    try {
      const room = await saveHoodProfile({ primaryHood, alternateHood, handle })
      rememberRoom(room)
      setState((current) => ({ ...current, onboardingStep: 1 }))
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not save your hood.")
    }
  }

  async function finishOnboarding() {
    if (!requireAccount()) return
    const firstMale = lineup.firstMale || "Prabhas"
    const secondMale = lineup.secondMale || "Jr NTR"
    const firstFemale = lineup.firstFemale || "Sai Pallavi"
    const secondFemale = lineup.secondFemale || "Rashmika Mandanna"
    const welcome = state.handle
    const starLineup = { firstMale, secondMale, firstFemale, secondFemale }
    const favourites = {
      ...state.favourites,
      maleStars: { ...state.favourites.maleStars, first: firstMale, second: secondMale },
      femaleStars: { ...state.favourites.femaleStars, first: firstFemale, second: secondFemale },
    }
    try {
      const room = await saveHoodProfile({ starLineup, favourites, onboarded: true, handle: state.handle, primaryHood: state.primaryHood, alternateHood: state.alternateHood })
      rememberRoom(room)
      setModal(null)
      showToast(`Welcome ${welcome}! Lineup locked.`)
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not save the lineup.")
    }
  }

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get("email") ?? "").trim()
    const pass = String(data.get("password") ?? "")
    const confirm = String(data.get("confirm") ?? "")
    const supabase = createClient()
    if (accountMode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password: pass })
      if (error) {
        showToast(error.message)
        return
      }
    } else {
      if (pass !== confirm) {
        showToast("Passwords do not match.")
        return
      }
      if (pass.length < 6) {
        showToast("Use at least 6 characters.")
        return
      }
      const { data: created, error } = await supabase.auth.signUp({ email, password: pass })
      if (error) {
        showToast(error.message)
        return
      }
      if (!created.session) {
        setAccountMode("signin")
        showToast("Check your email to confirm the account, then sign in.")
        return
      }
    }
    const room = await loadHoodRoom()
    rememberRoom(room)
    if (room.me?.onboarded) {
      setModal(null)
      showToast("Signed in.")
      return
    }
    setModal("personal")
    showToast(accountMode === "signin" ? "Signed in. Finish your details." : "Account created. Add your details.")
  }

  async function handlePersonal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!requireAccount()) return
    const data = new FormData(event.currentTarget)
    const personal = {
      fullName: String(data.get("fullName") ?? "").trim() || "Crazy Fan",
      city: String(data.get("city") ?? "").trim() || "Hyderabad",
      ageGroup: String(data.get("ageGroup") ?? "18-24"),
      bio: String(data.get("bio") ?? "").trim() || "First Day First Show energy all year round.",
    }
    try {
      const room = await saveHoodProfile(personal)
      rememberRoom(room)
      openOnboarding(0)
      showToast("Personal details saved. Pick your hood and stars.")
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not save your details.")
    }
  }

  async function votePoll(pollId: string, optionId: string) {
    if (!requireAccount()) return
    if (state.userVotes[pollId]) {
      showToast("You already voted in this poll.")
      return
    }
    try {
      const room = await castHoodVote(pollId, optionId)
      rememberRoom(room)
      showToast("Vote recorded!")
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Vote did not save.")
    }
  }

  async function createCustomPoll(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!requireAccount()) return
    const data = new FormData(event.currentTarget)
    const question = String(data.get("question") ?? "").trim()
    const opt1 = String(data.get("opt1") ?? "").trim()
    const opt2 = String(data.get("opt2") ?? "").trim()
    const opt3 = String(data.get("opt3") ?? "").trim()
    if (!question || !opt1 || !opt2) {
      showToast("Enter a poll question and at least 2 options.")
      return
    }
    const options = [
      { id: "a", label: opt1, votes: 0 },
      { id: "b", label: opt2, votes: 0 },
    ]
    if (opt3) options.push({ id: "c", label: opt3, votes: 0 })
    const poll: Poll = {
      id: `p_${Date.now()}`,
      question,
      hood: String(data.get("hood") || state.primaryHood || "All Hoods"),
      options,
    }
    try {
      const room = await publishHoodPoll(poll)
      rememberRoom(room)
      event.currentTarget.reset()
      showToast("New community poll published!")
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not publish that poll.")
    }
  }

  async function setClashPick(title: string) {
    if (!requireAccount()) return
    try {
      const room = await saveHoodProfile({ clashPick: title })
      rememberRoom(room)
      showToast(`Opening Clash pick locked: ${title}`)
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not save that pick.")
    }
  }

  async function toggleWatchlist(movieId: string) {
    if (!requireAccount()) return
    try {
      const result = await toggleHoodWatchlist(movieId)
      rememberRoom(result.snapshot)
      showToast(result.saved ? `Added ${result.title} to watchlist` : `Removed ${result.title} from watchlist`)
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Watchlist did not save.")
    }
  }

  function updateFilter(key: "hood" | "search", value: string) {
    setState((current) => ({ ...current, filters: { ...current.filters, [key]: value } }))
  }

  async function updateFavRank(category: FavKey, rankKey: "first" | "second", value: string) {
    if (!requireAccount()) return
    const starLineup = { ...state.starLineup }
    if (category === "maleStars" && rankKey === "first") starLineup.firstMale = value
    if (category === "maleStars" && rankKey === "second") starLineup.secondMale = value
    if (category === "femaleStars" && rankKey === "first") starLineup.firstFemale = value
    if (category === "femaleStars" && rankKey === "second") starLineup.secondFemale = value
    const favourites = {
      ...state.favourites,
      [category]: { ...state.favourites[category], [rankKey]: value },
    }
    try {
      const room = await saveHoodProfile({ favourites, starLineup })
      rememberRoom(room)
      showToast("Favourite updated")
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not save that favourite.")
    }
  }

  async function addCustomFavouriteItem(category: FavKey) {
    if (!requireAccount()) return
    const selectEl = document.getElementById(`favSelect_${category}`) as HTMLSelectElement | null
    const customEl = document.getElementById(`favCustom_${category}`) as HTMLInputElement | null
    const chosen = customEl?.value.trim() || selectEl?.value || ""
    if (!chosen) return
    const favourites = {
      ...state.favourites,
      [category]: {
        ...state.favourites[category],
        extras: [...state.favourites[category].extras, chosen],
      },
    }
    try {
      const room = await saveHoodProfile({ favourites })
      rememberRoom(room)
      if (customEl) customEl.value = ""
      showToast(`Added "${chosen}"`)
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not add that favourite.")
    }
  }

  async function removeCustomFavouriteItem(category: FavKey, index: number) {
    if (!requireAccount()) return
    const favourites = {
      ...state.favourites,
      [category]: {
        ...state.favourites[category],
        extras: state.favourites[category].extras.filter((_, itemIndex) => itemIndex !== index),
      },
    }
    try {
      const room = await saveHoodProfile({ favourites })
      rememberRoom(room)
      showToast("Removed extra favourite")
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not remove that favourite.")
    }
  }

  async function copyProfileJson() {
    const payload = JSON.stringify(
      {
        account: state.account,
        personal: state.personal,
        primaryHood: state.primaryHood,
        alternateHood: state.alternateHood,
        handle: state.handle,
        starLineup: state.starLineup,
        favourites: state.favourites,
        clashPick: state.clashPick,
        watchlist: state.watchlist,
      },
      null,
      2,
    )
    let copied = false
    try {
      await navigator.clipboard.writeText(payload)
      copied = true
    } catch {
      try {
        const area = document.createElement("textarea")
        area.value = payload
        area.style.position = "fixed"
        area.style.opacity = "0"
        document.body.appendChild(area)
        area.select()
        copied = document.execCommand("copy")
        document.body.removeChild(area)
      } catch {
        copied = false
      }
    }
    showToast(copied ? "Profile JSON copied to clipboard!" : "Prepared profile JSON in console.")
    if (!copied) console.log(payload)
  }

  async function resetDemoData() {
    if (!requireAccount()) return
    const next = createDefaultState()
    try {
      const room = await saveHoodProfile({
        fullName: next.personal.fullName,
        city: next.personal.city,
        ageGroup: next.personal.ageGroup,
        bio: next.personal.bio,
        primaryHood: next.primaryHood,
        alternateHood: next.alternateHood,
        handle: next.handle,
        starLineup: next.starLineup,
        favourites: next.favourites,
        clashPick: next.clashPick,
        watchlist: [],
        onboarded: false,
      })
      rememberRoom(room)
      showToast("Your profile was reset. Shared polls stay.")
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not reset your profile.")
    }
  }

  const done1 = Boolean(userId)
  const done2 = Boolean(state.personal.fullName && state.personal.fullName !== "Crazy Fan")
  const done3 = Boolean(state.handle && state.primaryHood)
  const done4 = Boolean(state.onboarded)

  const api: FanApi = {
    state,
    catalog,
    setClashPick,
    votePoll,
    createCustomPoll,
    updateFilter,
    toggleWatchlist,
    openOnboarding,
    copyProfileJson,
    resetDemoData,
    updateFavRank,
    addCustomFavouriteItem,
    removeCustomFavouriteItem,
  }

  return (
    <FanContext.Provider value={api}>
    <div>
      <div
        id="toastBanner"
        className={`fixed bottom-5 right-5 z-[90] max-w-sm rounded-2xl border border-goldAccent/40 bg-surfaceElevated/95 px-4 py-3 text-sm font-medium text-white shadow-2xl backdrop-blur-md ${toast ? "" : "hidden"}`}
      >
        <div className="flex items-center gap-3">
          <i className="fa-solid fa-bolt text-goldAccent" />
          <span>{toast ?? "Updated!"}</span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-borderSubtle bg-obsidian/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 text-left">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-goldAccent to-crimsonPulse font-display text-2xl font-bold text-obsidian shadow-lg">
                CF
              </div>
              <div>
                <div className="font-display text-2xl leading-none tracking-wider text-white">CRAZY FANS</div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-goldAccent">
                  {state.primaryHood} Hood • {state.handle}
                </div>
              </div>
            </Link>
            <span className="hidden items-center gap-1.5 rounded-full border border-borderSubtle bg-surfaceElevated px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-300 sm:inline-flex">
              {done1 ? (
                <>
                  <i className="fa-solid fa-circle text-[7px] text-emerald-400" /> {state.account.email}
                </>
              ) : (
                <>
                  <i className="fa-solid fa-circle text-[7px] text-amber-400" /> Guest Fan
                </>
              )}
            </span>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {NAV.map((item) => {
              const active = page === item.id
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`rounded-xl px-3 py-2 text-xs font-bold uppercase tracking-wider transition ${
                    active ? "bg-goldAccent text-obsidian" : "text-gray-300 hover:bg-surfaceElevated hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openOnboarding(0)}
              className="rounded-xl border border-goldAccent/50 bg-goldAccent/10 px-3 py-2 text-xs font-bold uppercase tracking-wider text-goldAccent transition hover:bg-goldAccent hover:text-obsidian"
            >
              <i className="fa-solid fa-wand-magic-sparkles mr-1" /> Onboard
            </button>
            <button
              type="button"
              onClick={() => setModal("signup")}
              className="rounded-xl border border-borderSubtle bg-surfaceElevated px-3 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:border-goldAccent/50"
            >
              Account
            </button>
          </div>
        </div>
        <div className="border-t border-borderSubtle/70 bg-obsidian/70">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] sm:px-6">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
              <button type="button" onClick={() => setModal("signup")} className="flex items-center gap-1.5 font-semibold text-gray-300 transition hover:text-goldAccent">
                <span className={dotClass(done1)}>1</span>
                <span>Account</span>
              </button>
              <span className="text-gray-600">→</span>
              <button type="button" onClick={() => setModal("personal")} className="flex items-center gap-1.5 font-semibold text-gray-300 transition hover:text-goldAccent">
                <span className={dotClass(done2)}>2</span>
                <span>Personal Details</span>
              </button>
              <span className="text-gray-600">→</span>
              <button type="button" onClick={() => openOnboarding(0)} className="flex items-center gap-1.5 font-semibold text-gray-300 transition hover:text-goldAccent">
                <span className={dotClass(done3)}>3</span>
                <span>Hood & Handle</span>
              </button>
              <span className="text-gray-600">→</span>
              <button type="button" onClick={() => openOnboarding(1)} className="flex items-center gap-1.5 font-semibold text-gray-300 transition hover:text-goldAccent">
                <span className={dotClass(done4)}>4</span>
                <span>Star Lineup</span>
              </button>
            </div>
            <div className="text-[11px] text-gray-400">
              Opening Clash Pick: <strong className="text-goldAccent">{state.clashPick}</strong>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">{children}</main>

      <Modal open={modal === "signup"} onClose={() => setModal(null)}>
        <div className="w-full max-w-md rounded-2xl border border-borderSubtle bg-surface p-6 shadow-2xl">
          <ModalHeader kicker="Step 1 of 4" title="CREATE FAN ACCOUNT" onClose={() => setModal(null)} />
          <form onSubmit={handleSignup} className="mt-4 space-y-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">
              Email Address
              <input name="email" type="email" required placeholder="fan@crazyfans.in" className={fieldClass} />
            </label>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">
              Password
              <input name="password" type="password" required minLength={6} placeholder="Create password" className={fieldClass} />
            </label>
            {accountMode === "signup" ? (
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">
                Confirm Password
                <input name="confirm" type="password" required minLength={6} placeholder="Confirm password" className={fieldClass} />
              </label>
            ) : null}
            <button type="submit" className="w-full rounded-xl bg-goldAccent py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian transition hover:bg-amber-300">
              {accountMode === "signup" ? "Continue to Personal Details" : "Sign in"} <i className="fa-solid fa-arrow-right ml-1" />
            </button>
            <button
              type="button"
              onClick={() => setAccountMode((mode) => (mode === "signup" ? "signin" : "signup"))}
              className="w-full text-center text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-white"
            >
              {accountMode === "signup" ? "Already a fan? Sign in" : "Need an account? Create one"}
            </button>
          </form>
        </div>
      </Modal>

      <Modal open={modal === "personal"} onClose={() => setModal(null)}>
        <div className="w-full max-w-lg rounded-2xl border border-borderSubtle bg-surface p-6 shadow-2xl">
          <ModalHeader kicker="Step 2 of 4" title="PERSONAL DETAILS" onClose={() => setModal(null)} />
          <form onSubmit={handlePersonal} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">
                Full Name
                <input name="fullName" type="text" required placeholder="Arjun Reddy" className={fieldClass} />
              </label>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">
                City / Theatre Hub
                <input name="city" type="text" required placeholder="Hyderabad" className={fieldClass} />
              </label>
            </div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">
              Age Group
              <select name="ageGroup" className={fieldClass} defaultValue="18-24">
                <option value="18-24">18–24</option>
                <option value="25-34">25–34</option>
                <option value="35-44">35–44</option>
                <option value="45+">45+</option>
              </select>
            </label>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">
              Fan Bio / FDFS Tagline
              <input name="bio" type="text" placeholder="First Day First Show in IMAX — whistles & confetti only." className={fieldClass} />
            </label>
            <div className="flex items-center justify-between pt-2">
              <button type="button" onClick={() => setModal("signup")} className="text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-white">
                <i className="fa-solid fa-arrow-left mr-1" /> Back
              </button>
              <button type="submit" className="rounded-xl bg-goldAccent px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian transition hover:bg-amber-300">
                Choose Hood & Stars <i className="fa-solid fa-arrow-right ml-1" />
              </button>
            </div>
          </form>
        </div>
      </Modal>

      <Modal open={modal === "onboarding"} onClose={() => setModal(null)} scroll>
        <div className="my-auto w-full max-w-3xl rounded-2xl border border-borderSubtle bg-surface p-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-borderSubtle pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-goldAccent">
                {state.onboardingStep === 0
                  ? "Step 3 • Dual Film Hood & Crazy Handle"
                  : "Step 4 • Star Lineup (1st & 2nd Male + Female Stars)"}
              </span>
              <h2 className="font-display text-3xl text-white">SUPERFAN ONBOARDING</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setModal("signup")}
                className="rounded-lg border border-borderSubtle bg-obsidian px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-300 hover:text-goldAccent"
              >
                Start from Sign Up
              </button>
              <button type="button" onClick={() => setModal(null)} className="rounded-lg p-2 text-gray-400 hover:bg-surfaceElevated hover:text-white">
                <i className="fa-solid fa-xmark" />
              </button>
            </div>
          </div>
          <div className="mt-5">
            {state.onboardingStep === 0 ? (
              <div className="space-y-5">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-gray-400">1st Favourite Film Hood</div>
                  <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {HOODS.map((hood) => {
                      const active = state.tempHood === hood.id
                      return (
                        <button
                          key={hood.id}
                          type="button"
                          onClick={() => setPrimaryHood(hood.id)}
                          className={`rounded-xl border p-3 text-left transition ${
                            active ? "border-goldAccent bg-goldAccent/15 text-white" : "border-borderSubtle bg-obsidian text-gray-300 hover:border-gray-600"
                          }`}
                        >
                          <div className={`text-sm font-bold ${hood.accent}`}>{hood.label}</div>
                          <div className="text-[11px] text-gray-400">{hood.region}</div>
                        </button>
                      )
                    })}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">
                    2nd / Alternate Hood
                    <select
                      id="onboardAltHood"
                      key={`${state.tempHood}-${state.tempAltHood}`}
                      defaultValue={state.tempAltHood}
                      className={fieldClass}
                    >
                      {HOODS.map((hood) => (
                        <option key={hood.id} value={hood.id}>
                          {hood.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">
                    Crazy Superfan Handle
                    <input
                      value={handleDraft}
                      onChange={(event) => setHandleDraft(event.target.value)}
                      className={fieldClass}
                    />
                  </label>
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={saveOnboardingStep0}
                    className="rounded-xl bg-goldAccent px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian transition hover:bg-amber-300"
                  >
                    Next: Star Selection <i className="fa-solid fa-arrow-right ml-1" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <StarSelect label="1st Favourite Star" tone="text-goldAccent" value={lineup.firstMale} stars={catalog.maleStars} onChange={(value) => setLineup((current) => ({ ...current, firstMale: value }))} />
                  <StarSelect label="2nd Favourite Star" tone="text-gray-300" value={lineup.secondMale} stars={catalog.maleStars} onChange={(value) => setLineup((current) => ({ ...current, secondMale: value }))} />
                  <StarSelect label="1st Favourite Female Star" tone="text-crimsonPulse" value={lineup.firstFemale} stars={catalog.femaleStars} onChange={(value) => setLineup((current) => ({ ...current, firstFemale: value }))} />
                  <StarSelect label="2nd Favourite Female Star" tone="text-violetAccent" value={lineup.secondFemale} stars={catalog.femaleStars} onChange={(value) => setLineup((current) => ({ ...current, secondFemale: value }))} />
                </div>
                <div className="flex items-center justify-between pt-3">
                  <button type="button" onClick={() => openOnboarding(0)} className="text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-white">
                    <i className="fa-solid fa-arrow-left mr-1" /> Back to Hood
                  </button>
                  <button
                    type="button"
                    onClick={finishOnboarding}
                    className="rounded-xl bg-goldAccent px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian transition hover:bg-amber-300"
                  >
                    Complete Setup <i className="fa-solid fa-check ml-1" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
    </FanContext.Provider>
  )
}

function StarSelect({
  label,
  tone,
  value,
  stars,
  onChange,
}: {
  label: string
  tone: string
  value: string
  stars: readonly { name: string; hood: string }[]
  onChange: (value: string) => void
}) {
  return (
    <label className={`block text-xs font-bold uppercase tracking-wider ${tone}`}>
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className={fieldClass}>
        {stars.map((star) => (
          <option key={star.name} value={star.name}>
            {star.name} ({star.hood})
          </option>
        ))}
      </select>
    </label>
  )
}

function Modal({
  open,
  onClose,
  scroll,
  children,
}: {
  open: boolean
  onClose: () => void
  scroll?: boolean
  children: ReactNode
}) {
  if (!open) return null
  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm ${scroll ? "overflow-y-auto" : ""}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      {children}
    </div>
  )
}

function ModalHeader({ kicker, title, onClose }: { kicker: string; title: string; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between border-b border-borderSubtle pb-3">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-goldAccent">{kicker}</span>
        <h2 className="font-display text-3xl text-white">{title}</h2>
      </div>
      <button type="button" onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-surfaceElevated hover:text-white">
        <i className="fa-solid fa-xmark" />
      </button>
    </div>
  )
}

function PollChoices({ poll, votedId, onVote, roomy }: { poll: Poll; votedId?: string; onVote: (pollId: string, optionId: string) => void; roomy?: boolean }) {
  const total = poll.options.reduce((sum, option) => sum + option.votes, 0) || 1
  return (
    <div className={roomy ? "mt-4 space-y-3" : "mt-4 space-y-2.5"}>
      {poll.options.map((option) => {
        const pct = Math.round((option.votes / total) * 100)
        const picked = votedId === option.id
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onVote(poll.id, option.id)}
            className={`w-full rounded-xl border text-left transition ${roomy ? "p-3" : "p-2.5"} ${
              picked ? "border-goldAccent bg-goldAccent/15" : "border-borderSubtle bg-obsidian hover:border-gray-600"
            }`}
          >
            <div className={`flex items-center justify-between font-semibold ${roomy ? "text-sm" : "text-xs"}`}>
              <span className="text-white">{option.label}</span>
              <span className="text-goldAccent">
                {pct}% ({option.votes})
              </span>
            </div>
            <div className={`w-full overflow-hidden rounded-full bg-surfaceElevated ${roomy ? "mt-2 h-2" : "mt-1.5 h-1.5"}`}>
              <div className="h-full rounded-full bg-goldAccent" style={{ width: `${pct}%` }} />
            </div>
          </button>
        )
      })}
    </div>
  )
}

export function HomePage({
  state,
  onClash,
  onVote,
}: {
  state: FanState
  onClash: (title: string) => void
  onVote: (pollId: string, optionId: string) => void
}) {
  const { catalog } = useFan()
  const topStars = catalog.maleStars.slice(0, 5)
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        <section className="rounded-2xl border border-borderSubtle bg-gradient-to-br from-surface via-surfaceElevated to-obsidian p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-goldAccent/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-goldAccent">
              {state.primaryHood} • {state.handle}
            </span>
            <span className="text-xs text-gray-400">
              Alt Hood: <strong className="text-white">{state.alternateHood}</strong>
            </span>
          </div>
          <h1 className="mt-3 font-display text-4xl text-white sm:text-5xl">FDFS WHISTLE ZONE & STAR PULSE</h1>
          <p className="mt-2 max-w-2xl text-sm text-gray-300">
            Track opening-day hype, lock your Opening Clash winner, vote in live hood polls, manage your watchlist, and customize unlimited 1st, 2nd, and extra favourites across every cinema category.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="1st Star" value={state.starLineup.firstMale} tone="text-goldAccent" />
            <Stat label="2nd Star" value={state.starLineup.secondMale} tone="text-white" />
            <Stat label="1st Female" value={state.starLineup.firstFemale} tone="text-crimsonPulse" />
            <Stat label="2nd Female" value={state.starLineup.secondFemale} tone="text-violetAccent" />
          </div>
        </section>

        <section className="rounded-2xl border border-borderSubtle bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-crimsonPulse">Box Office Showdown</span>
              <h2 className="font-display text-3xl text-white">OPENING CLASH PREDICTOR</h2>
            </div>
            <span className="rounded-lg border border-goldAccent/30 bg-goldAccent/10 px-3 py-1 text-xs font-bold text-goldAccent">
              Pick: {state.clashPick}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <ClashCard
              title={CLASH_A}
              kicker="Tollywood • IMAX 3D"
              kickerClass="text-goldAccent"
              detail="High morning occupancy & pan-India whistle momentum"
              active={state.clashPick === CLASH_A}
              onPick={() => onClash(CLASH_A)}
            />
            <ClashCard
              title={CLASH_B}
              kicker="Kollywood • PCX / EpiQ"
              kickerClass="text-crimsonPulse"
              detail="Massive mass screen count & festival surge"
              active={state.clashPick === CLASH_B}
              onPick={() => onClash(CLASH_B)}
            />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {state.polls.map((poll) => (
            <div key={poll.id} className="rounded-2xl border border-borderSubtle bg-surface p-5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-goldAccent">{poll.hood}</div>
              <h3 className="mt-1 text-base font-bold text-white">{poll.question}</h3>
              <PollChoices poll={poll} votedId={state.userVotes[poll.id]} onVote={onVote} />
            </div>
          ))}
        </section>
      </div>

      <aside className="space-y-4 lg:col-span-4">
        <div className="rounded-2xl border border-borderSubtle bg-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-white">TOP STAR HYPE</h2>
            <Link href="/stars" className="text-xs font-bold text-goldAccent hover:underline">
              All Stars
            </Link>
          </div>
          <div className="mt-3 space-y-2.5">
            {topStars.map((star, index) => (
              <div key={star.id} className="flex items-center justify-between rounded-xl border border-borderSubtle bg-obsidian px-3.5 py-2.5">
                <div className="flex items-center gap-3">
                  <span className="font-display text-xl text-goldAccent">#{index + 1}</span>
                  <div>
                    <div className="text-sm font-bold text-white">{star.name}</div>
                    <div className="text-[11px] text-gray-400">
                      {star.hood} • {star.role}
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-emerald-500/15 px-2 py-1 text-xs font-bold text-emerald-400">{star.hype}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-borderSubtle bg-surface p-5">
          <h2 className="font-display text-2xl text-white">LATEST BUZZ</h2>
          <div className="mt-3 space-y-3">
            {catalog.news.slice(0, 3).map((item) => (
              <div key={item.id} className="rounded-xl border border-borderSubtle bg-obsidian p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-crimsonPulse">
                  {item.tag} • {item.hood}
                </div>
                <div className="mt-1 text-sm font-bold text-white">{item.title}</div>
                <p className="mt-1 text-xs text-gray-400">{item.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="rounded-xl border border-borderSubtle bg-obsidian/70 p-3">
      <div className="text-[11px] uppercase text-gray-400">{label}</div>
      <div className={`mt-0.5 text-sm font-bold ${tone}`}>{value}</div>
    </div>
  )
}

function ClashCard({
  title,
  kicker,
  kickerClass,
  detail,
  active,
  onPick,
}: {
  title: string
  kicker: string
  kickerClass: string
  detail: string
  active: boolean
  onPick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onPick}
      className={`rounded-xl border p-4 text-left transition ${
        active ? "border-goldAccent bg-goldAccent/15" : "border-borderSubtle bg-obsidian hover:border-gray-600"
      }`}
    >
      <div className={`text-[10px] font-bold uppercase tracking-wider ${kickerClass}`}>{kicker}</div>
      <div className="mt-1 font-display text-2xl text-white">{title}</div>
      <div className="mt-1 text-xs text-gray-400">{detail}</div>
    </button>
  )
}

export function PollsPage({
  state,
  onVote,
  onCreate,
}: {
  state: FanState
  onVote: (pollId: string, optionId: string) => void
  onCreate: (event: FormEvent<HTMLFormElement>) => void
}) {
  const totalVotes = state.polls.reduce((sum, poll) => sum + poll.options.reduce((inner, option) => inner + option.votes, 0), 0)
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-goldAccent">Community Arena</span>
          <h1 className="font-display text-4xl text-white">LIVE HOOD POLLS</h1>
        </div>
        <div className="flex gap-3 text-xs">
          <div className="rounded-xl border border-borderSubtle bg-surface px-4 py-2">
            <span className="text-gray-400">Active Polls:</span> <strong className="text-goldAccent">{state.polls.length}</strong>
          </div>
          <div className="rounded-xl border border-borderSubtle bg-surface px-4 py-2">
            <span className="text-gray-400">Total Votes:</span> <strong className="text-white">{totalVotes}</strong>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:col-span-8">
          {state.polls.map((poll) => (
            <div key={poll.id} className="rounded-2xl border border-borderSubtle bg-surface p-6">
              <div className="text-xs font-bold uppercase tracking-wider text-goldAccent">{poll.hood}</div>
              <h2 className="mt-1 text-lg font-bold text-white">{poll.question}</h2>
              <PollChoices poll={poll} votedId={state.userVotes[poll.id]} onVote={onVote} roomy />
            </div>
          ))}
        </div>
        <div className="lg:col-span-4">
          <form onSubmit={onCreate} className="space-y-3.5 rounded-2xl border border-borderSubtle bg-surface p-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-goldAccent">Fan Lab</span>
              <h2 className="font-display text-2xl text-white">CREATE CUSTOM POLL</h2>
            </div>
            <label className="block text-[11px] font-bold uppercase text-gray-400">
              Question
              <input name="question" type="text" required placeholder="Best interval block this season?" className="mt-1 w-full rounded-xl border border-borderSubtle bg-obsidian px-3 py-2 text-xs text-white focus:border-goldAccent focus:outline-none" />
            </label>
            <label className="block text-[11px] font-bold uppercase text-gray-400">
              Hood Tag
              <select name="hood" className="mt-1 w-full rounded-xl border border-borderSubtle bg-obsidian px-3 py-2 text-xs text-white focus:border-goldAccent focus:outline-none">
                <option value="All Hoods">All Hoods</option>
                {HOODS.map((hood) => (
                  <option key={hood.id} value={hood.id}>
                    {hood.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-[11px] font-bold uppercase text-gray-400">
              Option 1
              <input name="opt1" type="text" required placeholder="Mass Action Sequence" className="mt-1 w-full rounded-xl border border-borderSubtle bg-obsidian px-3 py-2 text-xs text-white focus:border-goldAccent focus:outline-none" />
            </label>
            <label className="block text-[11px] font-bold uppercase text-gray-400">
              Option 2
              <input name="opt2" type="text" required placeholder="Twist Cameo" className="mt-1 w-full rounded-xl border border-borderSubtle bg-obsidian px-3 py-2 text-xs text-white focus:border-goldAccent focus:outline-none" />
            </label>
            <label className="block text-[11px] font-bold uppercase text-gray-400">
              Option 3 (Optional)
              <input name="opt3" type="text" placeholder="BGM Drop" className="mt-1 w-full rounded-xl border border-borderSubtle bg-obsidian px-3 py-2 text-xs text-white focus:border-goldAccent focus:outline-none" />
            </label>
            <button type="submit" className="w-full rounded-xl bg-goldAccent py-2.5 text-xs font-extrabold uppercase tracking-wider text-obsidian transition hover:bg-amber-300">
              Publish Poll
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

function FilterBar({
  state,
  onFilter,
  searchPlaceholder,
  showSearch,
}: {
  state: FanState
  onFilter: (key: "hood" | "search", value: string) => void
  searchPlaceholder?: string
  showSearch?: boolean
}) {
  const hoodFilter = state.filters.hood || "All"
  return (
    <div className="flex flex-wrap items-center gap-2">
      {showSearch ? (
        <input
          type="text"
          value={state.filters.search}
          onChange={(event) => onFilter("search", event.target.value)}
          placeholder={searchPlaceholder}
          className="rounded-xl border border-borderSubtle bg-surface px-3 py-2 text-xs text-white focus:border-goldAccent focus:outline-none"
        />
      ) : null}
      <select
        value={hoodFilter}
        onChange={(event) => onFilter("hood", event.target.value)}
        className="rounded-xl border border-borderSubtle bg-surface px-3 py-2 text-xs text-white focus:border-goldAccent focus:outline-none"
      >
        <option value="All">All Hoods</option>
        {HOODS.map((hood) => (
          <option key={hood.id} value={hood.id}>
            {hood.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export function MoviesPage({
  state,
  onFilter,
  onToggle,
}: {
  state: FanState
  onFilter: (key: "hood" | "search", value: string) => void
  onToggle: (movieId: string) => void
}) {
  const hoodFilter = state.filters.hood || "All"
  const query = (state.filters.search || "").toLowerCase()
  const { catalog } = useFan()
  const filtered = catalog.movies.filter((movie) => {
    const matchHood = hoodFilter === "All" || movie.hood === hoodFilter
    const matchSearch = !query || movie.title.toLowerCase().includes(query) || movie.format.toLowerCase().includes(query)
    return matchHood && matchSearch
  })
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-goldAccent">Theatrical Slate</span>
          <h1 className="font-display text-4xl text-white">UPCOMING RELEASES & WATCHLIST</h1>
        </div>
        <FilterBar state={state} onFilter={onFilter} showSearch searchPlaceholder="Search movie or format..." />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((movie) => {
          const saved = state.watchlist.includes(movie.id)
          return (
            <div key={movie.id} className="flex flex-col justify-between rounded-2xl border border-borderSubtle bg-surface p-5">
              <div>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-goldAccent">{movie.hood}</span>
                  <span className="text-gray-400">{movie.format}</span>
                </div>
                <h2 className="mt-2 font-display text-2xl text-white">{movie.title}</h2>
                <p className="mt-1 text-xs text-gray-400">
                  Target Window: {movie.window} • Hype Score: <strong className="text-white">{movie.hype}/100</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggle(movie.id)}
                className={`mt-4 w-full rounded-xl py-2.5 text-xs font-extrabold uppercase tracking-wider transition ${
                  saved ? "bg-goldAccent text-obsidian" : "border border-borderSubtle bg-obsidian text-white hover:border-goldAccent"
                }`}
              >
                {saved ? (
                  <>
                    <i className="fa-solid fa-check mr-1" /> In Watchlist
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-plus mr-1" /> Add to Watchlist
                  </>
                )}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function CastPage({ state, onFilter }: { state: FanState; onFilter: (key: "hood" | "search", value: string) => void }) {
  const hoodFilter = state.filters.hood || "All"
  const query = (state.filters.search || "").toLowerCase()
  const matchStar = (star: { hood: string; name: string; role: string }) => {
    const okHood = hoodFilter === "All" || star.hood === hoodFilter
    const okSearch = !query || star.name.toLowerCase().includes(query) || star.role.toLowerCase().includes(query)
    return okHood && okSearch
  }
  const { catalog } = useFan()
  const males = catalog.maleStars.filter(matchStar)
  const females = catalog.femaleStars.filter(matchStar)
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-goldAccent">Star Power Index</span>
          <h1 className="font-display text-4xl text-white">MALE & FEMALE STAR ROSTER</h1>
        </div>
        <FilterBar state={state} onFilter={onFilter} showSearch searchPlaceholder="Search star or title..." />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {males.map((star) => (
          <div key={star.id} className="rounded-2xl border border-borderSubtle bg-surface p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-goldAccent">{star.hood}</span>
              <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-400">{star.hype}</span>
            </div>
            <div className="mt-1 text-lg font-bold text-white">{star.name}</div>
            <div className="text-xs text-gray-400">
              {star.role} • Index {star.rating}
            </div>
          </div>
        ))}
      </div>
      <h2 className="font-display text-3xl text-white">FEMALE LEADS</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {females.map((star) => (
          <div key={star.id} className="rounded-2xl border border-borderSubtle bg-surface p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-crimsonPulse">{star.hood}</span>
              <span className="text-xs font-bold text-gray-300">Index {star.rating}</span>
            </div>
            <div className="mt-1 text-lg font-bold text-white">{star.name}</div>
            <div className="text-xs text-gray-400">{star.role}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function NewsPage({ state, onFilter }: { state: FanState; onFilter: (key: "hood" | "search", value: string) => void }) {
  const hoodFilter = state.filters.hood || "All"
  const { catalog } = useFan()
  const items = catalog.news.filter((item) => hoodFilter === "All" || item.hood === hoodFilter)
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-goldAccent">Dispatches</span>
          <h1 className="font-display text-4xl text-white">HOOD BUZZ & NEWSROOM</h1>
        </div>
        <FilterBar state={state} onFilter={onFilter} />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item) => (
          <article key={item.id} className="rounded-2xl border border-borderSubtle bg-surface p-5">
            <div className="text-xs font-bold uppercase tracking-wider text-crimsonPulse">
              {item.tag} • {item.hood}
            </div>
            <h2 className="mt-1.5 text-lg font-bold text-white">{item.title}</h2>
            <p className="mt-2 text-sm text-gray-400">{item.summary}</p>
          </article>
        ))}
      </div>
    </div>
  )
}

export function ProfilePage({
  state,
  onEdit,
  onCopy,
  onReset,
  onRank,
  onAdd,
  onRemove,
  onToggle,
}: {
  state: FanState
  onEdit: () => void
  onCopy: () => void
  onReset: () => void
  onRank: (category: FavKey, rankKey: "first" | "second", value: string) => void
  onAdd: (category: FavKey) => void
  onRemove: (category: FavKey, index: number) => void
  onToggle: (movieId: string) => void
}) {
  const { catalog } = useFan()
  const savedMovies = catalog.movies.filter((movie) => state.watchlist.includes(movie.id))
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-8">
        <div className="rounded-2xl border border-borderSubtle bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-goldAccent">
                {state.primaryHood} • {state.handle}
              </span>
              <h1 className="font-display text-4xl text-white">{state.personal.fullName}</h1>
              <p className="text-xs text-gray-400">
                {state.personal.city} • Age {state.personal.ageGroup} • {state.personal.bio}
              </p>
              {state.account.email ? <p className="mt-1 text-[11px] text-emerald-400">Account: {state.account.email}</p> : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onEdit}
                className="rounded-xl border border-goldAccent/50 bg-goldAccent/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-goldAccent transition hover:bg-goldAccent hover:text-obsidian"
              >
                Edit Hood & Stars
              </button>
              <button
                type="button"
                onClick={onCopy}
                className="rounded-xl border border-borderSubtle bg-obsidian px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-gray-200 transition hover:border-goldAccent"
              >
                Copy JSON
              </button>
              <button
                type="button"
                onClick={onReset}
                className="rounded-xl border border-crimsonPulse/40 bg-crimsonPulse/10 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-crimsonPulse transition hover:bg-crimsonPulse hover:text-white"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {FAV_CATEGORIES.map((category) => {
            const entry = state.favourites[category.key]
            return (
              <div key={category.key} className="space-y-3 rounded-2xl border border-borderSubtle bg-surface p-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-white">{category.title}</h2>
                  <span className="text-[11px] font-semibold text-goldAccent">1st • 2nd • +{entry.extras.length}</span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="block text-[10px] font-bold uppercase text-gray-400">
                    1st Favourite
                    <select
                      value={entry.first}
                      onChange={(event) => onRank(category.key, "first", event.target.value)}
                      className="mt-1 w-full rounded-lg border border-borderSubtle bg-obsidian px-2.5 py-2 text-xs text-white focus:border-goldAccent focus:outline-none"
                    >
                      {choiceOptions(category.choices, entry.first)}
                    </select>
                  </label>
                  <label className="block text-[10px] font-bold uppercase text-gray-400">
                    2nd Favourite
                    <select
                      value={entry.second}
                      onChange={(event) => onRank(category.key, "second", event.target.value)}
                      className="mt-1 w-full rounded-lg border border-borderSubtle bg-obsidian px-2.5 py-2 text-xs text-white focus:border-goldAccent focus:outline-none"
                    >
                      {choiceOptions(category.choices, entry.second)}
                    </select>
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    id={`favSelect_${category.key}`}
                    className="w-1/2 rounded-lg border border-borderSubtle bg-obsidian px-2 py-1.5 text-xs text-white focus:border-goldAccent focus:outline-none"
                  >
                    {category.choices.map((choice) => (
                      <option key={choice} value={choice}>
                        {choice}
                      </option>
                    ))}
                  </select>
                  <input
                    id={`favCustom_${category.key}`}
                    type="text"
                    placeholder="Or type & Enter..."
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault()
                        onAdd(category.key)
                      }
                    }}
                    className="w-1/2 rounded-lg border border-borderSubtle bg-obsidian px-2.5 py-1.5 text-xs text-white focus:border-goldAccent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => onAdd(category.key)}
                    className="shrink-0 rounded-lg bg-goldAccent px-3 py-1.5 text-xs font-extrabold text-obsidian hover:bg-amber-300"
                  >
                    + Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {entry.extras.map((item, index) => (
                    <span key={`${item}-${index}`} className="inline-flex items-center gap-1.5 rounded-full border border-borderSubtle bg-surfaceElevated px-2.5 py-1 text-xs text-gray-200">
                      {item}
                      <button type="button" onClick={() => onRemove(category.key, index)} className="text-gray-400 hover:text-crimsonPulse" aria-label={`Remove ${item}`}>
                        <i className="fa-solid fa-xmark" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <aside className="space-y-4 lg:col-span-4">
        <div className="rounded-2xl border border-borderSubtle bg-surface p-5">
          <h2 className="font-display text-2xl text-white">WATCHLIST ({savedMovies.length})</h2>
          <div className="mt-3 space-y-2 text-xs">
            {savedMovies.length ? (
              savedMovies.map((movie) => (
                <div key={movie.id} className="flex items-center justify-between rounded-xl border border-borderSubtle bg-obsidian px-3 py-2">
                  <div>
                    <div className="font-bold text-white">{movie.title}</div>
                    <div className="text-[11px] text-gray-400">
                      {movie.hood} • {movie.format}
                    </div>
                  </div>
                  <button type="button" onClick={() => onToggle(movie.id)} className="text-gray-400 hover:text-crimsonPulse" aria-label={`Remove ${movie.title}`}>
                    <i className="fa-solid fa-trash" />
                  </button>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-borderSubtle bg-obsidian p-3 text-gray-400">No movies in watchlist yet. Visit Releases to add.</div>
            )}
          </div>
        </div>
        <div className="rounded-2xl border border-borderSubtle bg-surface p-5">
          <h2 className="font-display text-2xl text-white">FULL FAVOURITES ROSTER</h2>
          <div className="mt-3 space-y-2.5 text-xs">
            {FAV_CATEGORIES.map((category) => {
              const entry = state.favourites[category.key]
              const allList = [entry.first, entry.second, ...entry.extras].filter(Boolean)
              return (
                <div key={category.key} className="rounded-xl border border-borderSubtle bg-obsidian p-3">
                  <div className="font-bold uppercase tracking-wider text-goldAccent">{category.title}</div>
                  <div className="mt-1 text-gray-200">{allList.join(" • ")}</div>
                </div>
              )
            })}
          </div>
        </div>
      </aside>
    </div>
  )
}

