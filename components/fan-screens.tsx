"use client"

import { CastPage, HomePage, MoviesPage, NewsPage, PollsPage, ProfilePage, useFan } from "@/components/fan-app"

export function HubScreen() {
  const { state, setClashPick, votePoll } = useFan()
  return <HomePage state={state} onClash={setClashPick} onVote={votePoll} />
}

export function PollsScreen() {
  const { state, votePoll, createCustomPoll } = useFan()
  return <PollsPage state={state} onVote={votePoll} onCreate={createCustomPoll} />
}

export function ReleasesScreen() {
  const { state, updateFilter, toggleWatchlist } = useFan()
  return <MoviesPage state={state} onFilter={updateFilter} onToggle={toggleWatchlist} />
}

export function StarsScreen() {
  const { state, updateFilter } = useFan()
  return <CastPage state={state} onFilter={updateFilter} />
}

export function BuzzScreen() {
  const { state, updateFilter } = useFan()
  return <NewsPage state={state} onFilter={updateFilter} />
}

export function ProfileScreen() {
  const { state, openOnboarding, copyProfileJson, resetDemoData, updateFavRank, addCustomFavouriteItem, removeCustomFavouriteItem, toggleWatchlist } = useFan()
  return (
    <ProfilePage
      state={state}
      onEdit={() => openOnboarding(0)}
      onCopy={() => void copyProfileJson()}
      onReset={resetDemoData}
      onRank={updateFavRank}
      onAdd={addCustomFavouriteItem}
      onRemove={removeCustomFavouriteItem}
      onToggle={toggleWatchlist}
    />
  )
}
