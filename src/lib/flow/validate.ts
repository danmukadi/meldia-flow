// Checks that something is really a board before it's stored. Server Functions
// can be called directly over the network, so they never trust their input.

import type { Board } from './types'

const MAX_BOARD_BYTES = 500_000 // a generous cap for one saved system

const isPoint = (v: unknown) =>
  !!v && typeof v === 'object' && Number.isFinite((v as { x: unknown }).x) && Number.isFinite((v as { y: unknown }).y)

const isListOf = (v: unknown, check: (item: Record<string, unknown>) => boolean) =>
  Array.isArray(v) && v.every((item) => !!item && typeof item === 'object' && check(item as Record<string, unknown>))

const hasCard = (c: Record<string, unknown>) => typeof c.id === 'string' && isPoint(c.position)

export function isBoard(value: unknown): value is Board {
  if (!value || typeof value !== 'object') return false
  const b = value as Record<string, unknown>
  if (JSON.stringify(value).length > MAX_BOARD_BYTES) return false
  return (
    isListOf(b.connections, (c) => typeof c.from === 'string' && typeof c.to === 'string' && typeof c.color === 'string') &&
    isListOf(b.incomeFlows, (c) => hasCard(c) && typeof c.payAmount === 'number') &&
    isListOf(b.expenseFlows, (c) => hasCard(c) && typeof c.amount === 'number') &&
    isListOf(b.savingFlows, (c) => hasCard(c) && typeof c.amount === 'number') &&
    isListOf(b.expenseGroups, (c) => hasCard(c) && Array.isArray(c.items)) &&
    (b.jumpstartPos === null || isPoint(b.jumpstartPos)) &&
    typeof b.systemName === 'string' &&
    (b.systemCreatedAt === null || typeof b.systemCreatedAt === 'string')
  )
}
