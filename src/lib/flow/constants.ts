// Fixed sizes, ids and colors for board components.

// Id the Jumpstart Key (the system) uses in connections and the minimap.
export const JUMPSTART_KEY_ID = 'jumpstart-key'

// Card sizes in grid px (they match the cards' Tailwind sizes).
export const JUMPSTART_KEY_SIZE = { width: 384, height: 80 } // w-[24rem] h-[5rem]
export const INCOME_FLOW_SIZE = { width: 736, height: 480 } // w-[46rem] h-[30rem]
export const EXPENSE_SIZE = { width: 480, height: 320 } // w-[30rem] h-[20rem]
export const EXPENSE_COMPACT_SIZE = { width: 352, height: 160 } // w-[22rem] h-[10rem]
export const EXPENSE_GROUP_SIZE = { width: 480, height: 496 } // w-[30rem] h-[31rem], with 5 items or more; shorter with fewer (groupSize in geometry.ts)
export const SAVING_SIZE = { width: 480, height: 384 } // w-[30rem] h-[24rem]

// Zoom the view flies to when a new component is created.
export const SYSTEM_FOCUS_ZOOM = 1.2
export const INCOME_FOCUS_ZOOM = 0.8
export const EXPENSE_FOCUS_ZOOM = 1
export const SAVING_FOCUS_ZOOM = 1

// Link colors.
export const SYSTEM_LINK_COLOR = '#FACC15' // gold, the system key
export const INCOME_LINK_COLOR = '#22C55E' // green, dragged out of an income
export const EXPENSE_LINK_COLOR = '#EF4444' // red, income -> expense
export const SAVING_LINK_COLOR = '#3B82F6' // blue, income -> saving

// While testing, in development only (never in production): a system can be
// run with just the system on the grid (no income or expense needed), and guests
// aren't stopped after their free runs. Set to false to try the real rules.
export const RELAXED_RUN_RULES = process.env.NODE_ENV !== 'production'

// How many times the system can be run: a guest once per visit, a free account twice
// for the life of the account, a subscribed account without limit. The 2 is also in
// the database (supabase/migrations/0004_runs_and_wall.sql): keep them in step.
export const RUN_LIMITS = { guest: 1, free: 2 }
// Flip to true to skip the run limits while testing other things (development only).
const SKIP_RUN_LIMITS_WHILE_TESTING = false
export const RELAXED_RUN_LIMITS = process.env.NODE_ENV !== 'production' && SKIP_RUN_LIMITS_WHILE_TESTING

// How many of each kind of card a guest can add (a signed-in user has no limit
// for now), and a guest can't add groups of expenses at all. Not settled: see docs/funnel.md.
export const GUEST_LIMITS = { income: 1, expense: 4, saving: 1 }

// How many systems an account can keep: a free account one, a subscribed one up to
// twenty. (A guest can't save at all.) Also enforced on the server and in the database.
export const SYSTEM_LIMITS = { free: 1, paid: 20 }

// Space kept between a new component and its neighbours, in grid px.
export const PLACEMENT_GAP = 80
