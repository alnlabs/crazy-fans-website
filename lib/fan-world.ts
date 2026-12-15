export const STORAGE_KEY = "crazyFansState_v2026_12"

export const HOODS = [
  { id: "Tollywood", label: "Tollywood Hood", region: "Hyderabad & Telugu Cinema", accent: "text-amber-400" },
  { id: "Kollywood", label: "Kollywood Hood", region: "Chennai & Tamil Cinema", accent: "text-rose-400" },
  { id: "Bollywood", label: "Bollywood Hood", region: "Mumbai & Hindi Cinema", accent: "text-purple-400" },
  { id: "Sandalwood", label: "Sandalwood Hood", region: "Bengaluru & Kannada Cinema", accent: "text-emerald-400" },
  { id: "Mollywood", label: "Mollywood Hood", region: "Kochi & Malayalam Cinema", accent: "text-sky-400" },
] as const

export type HoodId = (typeof HOODS)[number]["id"]

export const MALE_STARS = [
  { id: "prabhas", name: "Prabhas", hood: "Tollywood", role: "Rebel Mass Star", rating: 96, hype: "+8.4%" },
  { id: "allu-arjun", name: "Allu Arjun", hood: "Tollywood", role: "Icon Star", rating: 95, hype: "+7.9%" },
  { id: "ram-charan", name: "Ram Charan", hood: "Tollywood", role: "Mega Power Star", rating: 94, hype: "+6.8%" },
  { id: "ntr", name: "Jr NTR", hood: "Tollywood", role: "Man of Masses", rating: 95, hype: "+7.2%" },
  { id: "vijay", name: "Vijay", hood: "Kollywood", role: "Thalapathy", rating: 96, hype: "+9.1%" },
  { id: "ajith", name: "Ajith Kumar", hood: "Kollywood", role: "Thala Mass Star", rating: 93, hype: "+5.7%" },
  { id: "dhanush", name: "Dhanush", hood: "Kollywood", role: "National Award Lead", rating: 91, hype: "+4.9%" },
  { id: "srk", name: "Shah Rukh Khan", hood: "Bollywood", role: "King of Romance & Action", rating: 97, hype: "+8.0%" },
  { id: "ranbir", name: "Ranbir Kapoor", hood: "Bollywood", role: "Versatile Superstar", rating: 92, hype: "+6.2%" },
  { id: "yash", name: "Yash", hood: "Sandalwood", role: "Rocking Star", rating: 95, hype: "+8.7%" },
  { id: "fahadh", name: "Fahadh Faasil", hood: "Mollywood", role: "Powerhouse Performer", rating: 92, hype: "+7.5%" },
] as const

export const FEMALE_STARS = [
  { id: "rashmika", name: "Rashmika Mandanna", hood: "Tollywood", role: "Pan-India Lead", rating: 93 },
  { id: "samantha", name: "Samantha Ruth Prabhu", hood: "Tollywood", role: "Action & Drama Star", rating: 91 },
  { id: "sai-pallavi", name: "Sai Pallavi", hood: "Tollywood", role: "Natural & Dance Icon", rating: 94 },
  { id: "pooja-hegde", name: "Pooja Hegde", hood: "Tollywood", role: "Commercial Lead", rating: 88 },
  { id: "nayanthara", name: "Nayanthara", hood: "Kollywood", role: "Lady Superstar", rating: 93 },
  { id: "trisha", name: "Trisha Krishnan", hood: "Kollywood", role: "Versatile Lead", rating: 90 },
  { id: "alia-bhatt", name: "Alia Bhatt", hood: "Bollywood", role: "Powerhouse Lead", rating: 94 },
  { id: "deepika", name: "Deepika Padukone", hood: "Bollywood", role: "Global Action Lead", rating: 93 },
  { id: "rukmini", name: "Rukmini Vasanth", hood: "Sandalwood", role: "Breakout Lead", rating: 89 },
  { id: "nazriya", name: "Nazriya Nazim", hood: "Mollywood", role: "Fan Favourite Lead", rating: 89 },
] as const

export const FAVOURITE_OPTIONS_POOL = {
  directors: ["S. S. Rajamouli", "Sukumar", "Prashanth Neel", "Lokesh Kanagaraj", "Nelson Dilipkumar", "Atlee", "Rajkumar Hirani", "Vetrimaaran", "Rishab Shetty", "Lijo Jose Pellissery"],
  composers: ["M. M. Keeravani", "Anirudh Ravichander", "Devi Sri Prasad", "A. R. Rahman", "Ravi Basrur", "Santhosh Narayanan", "Pritam", "Jakes Bejoy", "Thaman S"],
  movies: ["Baahubali 2: The Conclusion", "RRR", "KGF: Chapter 2", "Leo", "Jawan", "Pushpa: The Rise", "Aavesham", "Vada Chennai", "Kantara", "3 Idiots"],
  theatres: ["IMAX Laser", "4DX Motion", "PCX / EpiQ Giant Screen", "Dolby Atmos Single Screen", "FDFS Whistle Zone"],
  villains: ["Bhalla / Bhallaladeva", "Adheera", "Garuda", "Antony Das", "Raghavan", "Kaal", "Bhairava Commander"],
  cinematographers: ["K. K. Senthil Kumar", "Ravi Varman", "Bhuvan Gowda", "Manoj Paramahamsa", "Red Bull VFX", "DNEG India"],
  comedians: ["Brahmanandam", "Vennela Kishore", "Sunil", "Yogi Babu", "Soori", "Johnny Lever", "Basil Joseph"],
  characterArtists: ["Prakash Raj", "Rao Ramesh", "Jagapathi Babu", "Murali Sharma", "Nassar", "Pankaj Tripathi", "Joju George"],
} as const

export const MOVIES = [
  { id: "m1", title: "KALKI: HORIZON PROTOCOL", hood: "Tollywood", window: "Summer Blockbuster", format: "IMAX 3D", hype: 97 },
  { id: "m2", title: "THALAIVAR: IRON CROWN", hood: "Kollywood", window: "Diwali Clash", format: "PCX / EpiQ", hype: 95 },
  { id: "m3", title: "MIRAGE: ZERO HOUR", hood: "Bollywood", window: "Republic Week", format: "Dolby Atmos", hype: 91 },
  { id: "m4", title: "KANTHA: COASTAL FURY", hood: "Sandalwood", window: "Monsoon Wave", format: "IMAX Laser", hype: 94 },
  { id: "m5", title: "KADAL: MIDNIGHT TIDE", hood: "Mollywood", window: "Onam Special", format: "4DX", hype: 89 },
] as const

export const NEWS_ITEMS = [
  { id: "n1", tag: "FDFS Tracker", hood: "Tollywood", title: "Advance booking surges across Hyderabad & Vizag single screens", summary: "Fan clubs are organizing midnight fan shows and charity drives ahead of opening weekend." },
  { id: "n2", tag: "Soundtrack Buzz", hood: "Kollywood", title: "Mass percussion theme trends #1 across streaming charts", summary: "Fans are remixing the interval drop and sharing theatre speaker test clips." },
  { id: "n3", tag: "Box Office Watch", hood: "Bollywood", title: "Pan-India theatrical screen count crosses 4,800 screens", summary: "Exhibitors report strong weekday hold projections for action spectacles." },
  { id: "n4", tag: "Cast & Crew", hood: "Sandalwood", title: "VFX & stunt unit wraps high-altitude sequence", summary: "Behind-the-scenes practical wire work draws praise from action enthusiasts." },
] as const

export const CLASH_A = "KALKI: HORIZON PROTOCOL"
export const CLASH_B = "THALAIVAR: IRON CROWN"

export type PageId = "home" | "polls" | "movies" | "cast" | "news" | "profile"
export type FavKey =
  | "maleStars"
  | "femaleStars"
  | "directors"
  | "composers"
  | "movies"
  | "theatres"
  | "villains"
  | "cinematographers"
  | "comedians"
  | "characterArtists"

export type FavEntry = { first: string; second: string; extras: string[] }
export type PollOption = { id: string; label: string; votes: number }
export type Poll = { id: string; question: string; hood: string; options: PollOption[] }

export type FanState = {
  activePage: PageId
  onboarded: boolean
  onboardingStep: number
  tempHood: string
  tempAltHood: string
  filters: { hood: string; search: string }
  account: { email: string; createdAt: string }
  personal: { fullName: string; city: string; ageGroup: string; bio: string }
  primaryHood: string
  alternateHood: string
  handle: string
  starLineup: { firstMale: string; secondMale: string; firstFemale: string; secondFemale: string }
  favourites: Record<FavKey, FavEntry>
  clashPick: string
  watchlist: string[]
  polls: Poll[]
  userVotes: Record<string, string>
}

const INITIAL_POLLS: Poll[] = [
  {
    id: "p1",
    question: "Which opening-day moment creates the loudest theatre roar?",
    hood: "All Hoods",
    options: [
      { id: "a", label: "Hero Slow-Mo Entry + BGM Drop", votes: 142 },
      { id: "b", label: "Interval Twist & Mass Dialogue", votes: 118 },
      { id: "c", label: "Climax Cameo Appearance", votes: 96 },
    ],
  },
  {
    id: "p2",
    question: "Best big-screen format for an action spectacle?",
    hood: "All Hoods",
    options: [
      { id: "a", label: "IMAX Laser", votes: 164 },
      { id: "b", label: "Giant Screen + Dolby Atmos", votes: 129 },
      { id: "c", label: "4DX Motion Seats", votes: 74 },
    ],
  },
]

export const FAV_CATEGORIES: { key: FavKey; title: string; choices: readonly string[] }[] = [
  { key: "maleStars", title: "Favourite Stars", choices: MALE_STARS.map((star) => star.name) },
  { key: "femaleStars", title: "Favourite Female Stars", choices: FEMALE_STARS.map((star) => star.name) },
  { key: "directors", title: "Favourite Directors", choices: FAVOURITE_OPTIONS_POOL.directors },
  { key: "composers", title: "Music Composers", choices: FAVOURITE_OPTIONS_POOL.composers },
  { key: "movies", title: "All-Time Movies", choices: FAVOURITE_OPTIONS_POOL.movies },
  { key: "theatres", title: "Theatre Formats", choices: FAVOURITE_OPTIONS_POOL.theatres },
  { key: "villains", title: "Villains / Antagonists", choices: FAVOURITE_OPTIONS_POOL.villains },
  { key: "cinematographers", title: "Cinematographers / VFX", choices: FAVOURITE_OPTIONS_POOL.cinematographers },
  { key: "comedians", title: "Comedians", choices: FAVOURITE_OPTIONS_POOL.comedians },
  { key: "characterArtists", title: "Character Artists", choices: FAVOURITE_OPTIONS_POOL.characterArtists },
]

function fav(first: string, second: string, extras: string[]): FavEntry {
  return { first, second, extras }
}

export function createDefaultState(): FanState {
  return {
    activePage: "home",
    onboarded: false,
    onboardingStep: 0,
    tempHood: "Tollywood",
    tempAltHood: "Kollywood",
    filters: { hood: "All", search: "" },
    account: { email: "", createdAt: "" },
    personal: {
      fullName: "Crazy Fan",
      city: "Hyderabad",
      ageGroup: "18-24",
      bio: "First Day First Show energy all year round.",
    },
    primaryHood: "Tollywood",
    alternateHood: "Kollywood",
    handle: "@RebelWhistle_HYD",
    starLineup: {
      firstMale: "Prabhas",
      secondMale: "Jr NTR",
      firstFemale: "Sai Pallavi",
      secondFemale: "Rashmika Mandanna",
    },
    favourites: {
      maleStars: fav("Prabhas", "Jr NTR", ["Vijay", "Yash"]),
      femaleStars: fav("Sai Pallavi", "Rashmika Mandanna", ["Alia Bhatt"]),
      directors: fav("S. S. Rajamouli", "Lokesh Kanagaraj", ["Sukumar"]),
      composers: fav("Anirudh Ravichander", "M. M. Keeravani", ["Devi Sri Prasad"]),
      movies: fav("Baahubali 2: The Conclusion", "RRR", ["KGF: Chapter 2"]),
      theatres: fav("IMAX Laser", "Giant Screen + Dolby Atmos", ["4DX Motion Seats"]),
      villains: fav("Bhalla / Bhallaladeva", "Adheera", []),
      cinematographers: fav("K. K. Senthil Kumar", "Ravi Varman", []),
      comedians: fav("Brahmanandam", "Vennela Kishore", []),
      characterArtists: fav("Prakash Raj", "Rao Ramesh", []),
    },
    clashPick: CLASH_A,
    watchlist: ["m1", "m2"],
    polls: INITIAL_POLLS.map((poll) => ({ ...poll, options: poll.options.map((option) => ({ ...option })) })),
    userVotes: {},
  }
}

function cloneEntry(entry: FavEntry): FavEntry {
  return { first: entry.first, second: entry.second, extras: [...entry.extras] }
}

export function ensureExtendedFavourites(state: FanState): FanState {
  const defaults = createDefaultState().favourites
  const next = { ...state.favourites }
  for (const key of Object.keys(defaults) as FavKey[]) {
    const current = next[key]
    if (!current || typeof current !== "object") {
      next[key] = cloneEntry(defaults[key])
    } else {
      next[key] = {
        first: current.first || defaults[key].first,
        second: current.second || defaults[key].second,
        extras: Array.isArray(current.extras) ? [...current.extras] : [],
      }
    }
  }
  state.favourites = next
  return state
}

export function ensureWatchlist(state: FanState): FanState {
  state.watchlist = Array.isArray(state.watchlist) ? state.watchlist.filter((id) => typeof id === "string") : []
  return state
}

export function loadState(): FanState {
  const base = createDefaultState()
  if (typeof window === "undefined") return base
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return base
    const parsed = JSON.parse(raw) as Partial<FanState>
    const merged: FanState = {
      ...base,
      ...parsed,
      filters: { ...base.filters, ...(parsed.filters ?? {}) },
      account: { ...base.account, ...(parsed.account ?? {}) },
      personal: { ...base.personal, ...(parsed.personal ?? {}) },
      starLineup: { ...base.starLineup, ...(parsed.starLineup ?? {}) },
      favourites: { ...base.favourites, ...(parsed.favourites ?? {}) },
      polls: Array.isArray(parsed.polls) ? parsed.polls : base.polls,
      userVotes: parsed.userVotes && typeof parsed.userVotes === "object" ? parsed.userVotes : {},
      activePage: parsed.activePage ?? "home",
    }
    return ensureWatchlist(ensureExtendedFavourites(merged))
  } catch {
    return base
  }
}

export function saveState(state: FanState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* ignore quota / private mode */
  }
}
