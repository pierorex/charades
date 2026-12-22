// Game rules as pure functions: state in, new state out. No DOM, no clock.
// Phases: ready -> playing -> review -> ready ... -> over

function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function buildDeck(words, seen = []) {
  const s = new Set(seen)
  return [...shuffle(words.filter((w) => !s.has(w))), ...shuffle(words.filter((w) => s.has(w)))]
}

export function createGame({ teams, rounds, seconds, words, seen }) {
  return {
    phase: 'ready',
    teams: teams.map((name, i) => ({ name: name.trim() || `Team ${i + 1}`, score: 0 })),
    rounds,
    seconds,
    turn: 0,
    words,
    deck: buildDeck(words, seen),
    word: null,
    results: [],
    remaining: 0,
  }
}

export const currentTeam = (g) => g.teams[g.turn % g.teams.length]
export const roundOf = (g) => Math.floor(g.turn / g.teams.length) + 1

function deal(g) {
  let deck = g.deck
  if (!deck.length) {
    const usedNow = new Set(g.results.map((r) => r.word))
    deck = shuffle(g.words.filter((w) => !usedNow.has(w)))
  }
  if (!deck.length) return { ...g, word: null, phase: 'review' }
  return { ...g, word: deck[0], deck: deck.slice(1) }
}

export function startTurn(g) {
  if (g.phase !== 'ready') return g
  return deal({ ...g, phase: 'playing', results: [], remaining: g.seconds * 1000 })
}

export function answer(g, got) {
  if (g.phase !== 'playing') return g
  return deal({ ...g, results: [...g.results, { word: g.word, got }] })
}

export function endTurn(g) {
  if (g.phase !== 'playing') return g
  return { ...g, phase: 'review', remaining: 0, word: null, results: [...g.results, { word: g.word, got: false }] }
}

export function toggleResult(g, i) {
  if (g.phase !== 'review') return g
  return { ...g, results: g.results.map((r, n) => (n === i ? { ...r, got: !r.got } : r)) }
}

export function confirmTurn(g) {
  if (g.phase !== 'review') return g
  const points = g.results.filter((r) => r.got).length
  const at = g.turn % g.teams.length
  const teams = g.teams.map((t, i) => (i === at ? { ...t, score: t.score + points } : t))
  const turn = g.turn + 1
  return { ...g, teams, turn, results: [], phase: turn >= g.rounds * g.teams.length ? 'over' : 'ready' }
}

export function winners(g) {
  const top = Math.max(...g.teams.map((t) => t.score))
  return g.teams.filter((t) => t.score === top)
}
