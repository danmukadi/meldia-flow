'use client'

import { useState } from 'react'

// The create / edit flow every component card shares, with the Command Center
// asking the questions and the card mirroring each answer live:
//   start(newCard)  add a new card and open its questions
//   edit(id)        reopen an existing card's questions (keeps a copy to restore)
//   update(patch)   change the card being filled in
//   confirm(done)   green "added / saved" reward for a beat, then close;
//                   `done` runs first with the card (e.g. to link it)
//   cancel()        a new card is removed; an edited one is restored
// `undo` hooks it into undo history: a pending "before" snapshot that only
// becomes an undo step when the change is confirmed.

const SUCCESS_MS = 1600

interface Undo {
  begin: () => void // take the "before" snapshot
  commit: () => void // the change happened: make it an undo step
  discard: () => void // cancelled: forget the snapshot
}

export function useCardEditor<T extends { id: string }>({
  items,
  setItems,
  remove,
  undo,
}: {
  items: T[]
  setItems: (update: (prev: T[]) => T[]) => void
  remove: (id: string) => void // remove a card (and its links)
  undo: Undo
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [before, setBefore] = useState<T | null>(null) // null = a new card
  const [success, setSuccess] = useState(false)

  const editing = items.find((c) => c.id === editingId) ?? null

  const update = (patch: Partial<T>) =>
    setItems((prev) => prev.map((c) => (c.id === editingId ? { ...c, ...patch } : c)))

  const start = (card: T) => {
    undo.begin()
    setItems((prev) => [...prev, card])
    setEditingId(card.id)
    setBefore(null)
  }

  // Returns the card being edited, or null if it doesn't exist.
  const edit = (id: string): T | null => {
    const card = items.find((c) => c.id === id)
    if (!card) return null
    undo.begin()
    setBefore(card)
    setEditingId(id)
    return card
  }

  const confirm = (done?: (card: T) => void) => {
    if (!editing || success) return
    undo.commit()
    done?.(editing)
    setSuccess(true)
    setTimeout(() => {
      setSuccess(false)
      setEditingId(null)
      setBefore(null)
    }, SUCCESS_MS)
  }

  const cancel = () => {
    if (!editingId) return
    undo.discard()
    if (before) {
      const original = before
      setItems((prev) => prev.map((c) => (c.id === original.id ? original : c)))
    } else {
      remove(editingId)
    }
    setEditingId(null)
    setBefore(null)
  }

  // Stop editing without restoring (e.g. the card was deleted with the system).
  const clear = () => {
    setEditingId(null)
    setBefore(null)
  }

  return { editingId, editing, before, success, update, start, edit, confirm, cancel, clear }
}
