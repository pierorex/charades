import test from 'node:test'
import assert from 'node:assert/strict'
import { answer, buildDeck, confirmTurn, createGame, currentTeam, endTurn, roundOf, startTurn, toggleResult, winners } from '../site/game.js'
import { CATEGORIES } from '../site/words.js'

const make = (o = {}) =>
  createGame({ teams: ['Red', 'Blue'], rounds: 2, seconds: 60, words: ['a', 'b', 'c', 'd', 'e'], ...o })

test('a new game waits for the first team with zero scores', () => {
  const g = make()
  assert.equal(g.phase, 'ready')
  assert.equal(currentTeam(g).name, 'Red')
  assert.deepEqual(g.teams.map((t) => t.score), [0, 0])
})

test('blank team names get a default', () => {
  assert.deepEqual(make({ teams: ['  ', ' Blue '] }).teams.map((t) => t.name), ['Team 1', 'Blue'])
})

test('unseen words are dealt before seen ones, with none lost', () => {
  const deck = buildDeck(['a', 'b', 'c', 'd'], ['a', 'c'])
  assert.deepEqual(deck.slice(0, 2).sort(), ['b', 'd'])
  assert.deepEqual([...deck].sort(), ['a', 'b', 'c', 'd'])
})

test('starting a turn deals a word and a full clock', () => {
  const g = startTurn(make())
  assert.equal(g.phase, 'playing')
  assert.equal(g.remaining, 60000)
  assert.ok(g.word)
  assert.equal(g.deck.length, 4)
})

test('answering records the word and deals a different one', () => {
  const a = startTurn(make())
  const b = answer(a, true)
  assert.deepEqual(b.results, [{ word: a.word, got: true }])
  assert.notEqual(b.word, a.word)
})

test('only correct words score, and only once the turn is confirmed', () => {
  let g = endTurn(answer(answer(startTurn(make()), true), false))
  assert.equal(g.phase, 'review')
  assert.equal(g.teams[0].score, 0)
  assert.equal(g.results.length, 3) // the word on screen at time-up is listed as missed
  assert.equal(g.results[2].got, false)
  g = confirmTurn(g)
  assert.equal(g.teams[0].score, 1)
  assert.equal(currentTeam(g).name, 'Blue')
  assert.equal(g.phase, 'ready')
})

test('review can correct a mistake before scoring', () => {
  const g = toggleResult(endTurn(startTurn(make())), 0)
  assert.equal(confirmTurn(g).teams[0].score, 1)
})

test('a used-up deck reshuffles, but never repeats a word within a turn', () => {
  let g = make({ words: ['a', 'b'] })
  g = confirmTurn(endTurn(startTurn(g)))
  g = answer(startTurn(g), true)
  assert.equal(g.phase, 'playing')
  assert.notEqual(g.word, g.results[0].word)
  g = answer(g, true)
  assert.equal(g.phase, 'review')
  assert.equal(g.results.length, 2)
})

test('the game ends after every team has had every round', () => {
  let g = make()
  const rounds = []
  while (g.phase !== 'over') {
    rounds.push(roundOf(g))
    g = confirmTurn(endTurn(startTurn(g)))
  }
  assert.deepEqual(rounds, [1, 1, 2, 2])
})

test('ties have several winners', () => {
  const g = make()
  assert.equal(winners(g).length, 2)
  g.teams[1].score = 3
  assert.deepEqual(winners(g).map((t) => t.name), ['Blue'])
})

test('actions in the wrong phase are ignored', () => {
  const g = make()
  assert.equal(answer(g, true), g)
  assert.equal(endTurn(g), g)
  assert.equal(confirmTurn(g), g)
})

test('every category has plenty of words and nothing appears twice', () => {
  const all = CATEGORIES.flatMap((c) => c.words.map((w) => w.toLowerCase()))
  for (const c of CATEGORIES) assert.ok(c.words.length >= 40, `${c.id} has ${c.words.length}`)
  const dupes = all.filter((w, i) => all.indexOf(w) !== i)
  assert.deepEqual(dupes, [])
})
