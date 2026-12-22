import { answer, confirmTurn, createGame, currentTeam, endTurn, roundOf, startTurn, toggleResult, winners } from './game.js'
import { createTilt } from './tilt.js'
import { CATEGORIES } from './words.js'

const app = document.getElementById('app')
const COLORS = ['#c92a43', '#1c6fb8', '#1d7f52', '#8a46b5', '#a85a0a', '#0f7a85']
const MIN_TEAMS = 2
const KEY = 'charades'

const defaults = {
  setup: { teams: ['Team 1', 'Team 2'], seconds: 60, rounds: 3, mode: 'hand', cats: CATEGORIES.map((c) => c.id) },
  seen: [],
  game: null,
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return { ...defaults, ...saved, setup: { ...defaults.setup, ...saved?.setup } }
  } catch {
    return defaults
  }
}

let { setup, seen, game } = load()
let paused = game?.phase === 'playing' // a reload mid-turn comes back paused
let deadline = 0
let leadUntil = 0 // forehead mode: time to raise the phone before the word shows
let flash = null // result shown after a tilt, until the phone is upright again
let lastTick = 0

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ setup, seen, game }))
  } catch {
    // Private mode or full storage: the game still works, it just won't resume.
  }
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const forehead = () => setup.mode === 'forehead'
const clockText = (s) => (s < 60 ? `${s}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`)
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
const teamStyle = (i) => `style="--team:${COLORS[i % COLORS.length]}"`

// ---------- sound, vibration, screen lock ----------

let audio
function beep(freq, ms) {
  if (!audio) return
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  const end = audio.currentTime + ms / 1000
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0.25, audio.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, end)
  osc.connect(gain).connect(audio.destination)
  osc.start()
  osc.stop(end)
}

function unlockAudio() {
  // Browsers only allow sound that starts from a tap.
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!audio && Ctx) audio = new Ctx()
  audio?.resume?.().catch(() => {})
}

let wakeLock
async function keepAwake(on) {
  try {
    if (on) wakeLock = await navigator.wakeLock?.request('screen')
    else await wakeLock?.release()
  } catch {
    // Not supported, or low battery.
  }
}

// ---------- clock ----------

const running = () => game?.phase === 'playing' && !paused && !leadUntil

function resume() {
  paused = false
  flash = null
  lastTick = 0
  keepAwake(true)
  if (forehead()) leadUntil = Date.now() + 4000
  else deadline = Date.now() + game.remaining
}

function pause() {
  if (game?.phase !== 'playing' || paused) return
  if (running()) game = { ...game, remaining: Math.max(0, deadline - Date.now()) }
  paused = true
  leadUntil = 0
  keepAwake(false)
  save()
  render()
}

function tickLead() {
  const secs = Math.ceil((leadUntil - Date.now()) / 1000)
  if (secs > 0) {
    if (secs !== lastTick) beep(440, 90)
    lastTick = secs
    app.querySelector('.lead').textContent = secs
    return
  }
  leadUntil = 0
  lastTick = 0
  deadline = Date.now() + game.remaining
  tilt = createTilt()
  beep(880, 250)
  render()
}

// ---------- tilt ----------

let tilt = createTilt()
let motionDenied = false

async function askForMotion() {
  // iPhones ask the player for permission, and only from a tap.
  try {
    const answer = await window.DeviceOrientationEvent?.requestPermission?.()
    motionDenied = answer === 'denied'
  } catch {
    motionDenied = true
  }
}

window.addEventListener('deviceorientation', (e) => {
  if (!forehead() || !running() || e.beta === null || e.gamma === null) return
  const { action, ready } = tilt(e.beta, e.gamma)
  if (action) {
    flash = action
    navigator.vibrate?.(80)
    actions[action]()
  } else if (flash && ready) {
    flash = null
    render()
  }
})

function paintClock() {
  const left = Math.max(0, running() ? deadline - Date.now() : game.remaining)
  const secs = Math.ceil(left / 1000)
  const time = app.querySelector('time')
  if (!time) return
  time.textContent = clockText(secs)
  app.querySelector('.bar i').style.transform = `scaleX(${left / (game.seconds * 1000)})`
  app.querySelector('.clock').classList.toggle('urgent', secs <= 10)
}

setInterval(() => {
  if (leadUntil) return tickLead()
  if (!running()) return
  const left = deadline - Date.now()
  if (left <= 0) {
    beep(220, 900)
    navigator.vibrate?.(500)
    update(endTurn(game))
    return
  }
  const secs = Math.ceil(left / 1000)
  if (secs <= 5 && secs !== lastTick) {
    lastTick = secs
    beep(660, 90)
  }
  paintClock()
}, 100)

document.addEventListener('visibilitychange', () => document.hidden && pause())
window.addEventListener('pagehide', pause)

// ---------- screens ----------

const option = (type, name, value, label, checked) =>
  `<label><input type="${type}" name="${name}" value="${value}" id="${name}-${value}" ${checked ? 'checked' : ''}><span>${label}</span></label>`

const duration = (s) => (s < 60 ? `${s} sec` : `${clockText(s)} min`)

function setupScreen() {
  return `
    <header>
      <h1 tabindex="-1">Charades</h1>
      <p class="dim">Act out the word without speaking. Your team guesses as many as it can before time runs out.</p>
    </header>
    <section>
      <fieldset>
        <legend>Teams</legend>
        <ul class="teams">${setup.teams.map((name, i) => `
          <li ${teamStyle(i)}>
            <input id="team-${i}" data-team="${i}" value="${esc(name)}" maxlength="24" autocomplete="off" aria-label="Name of team ${i + 1}">
            ${setup.teams.length > MIN_TEAMS ? `<button data-act="remove" data-i="${i}" aria-label="Remove ${esc(name || `team ${i + 1}`)}">&times;</button>` : ''}
          </li>`).join('')}
        </ul>
      </fieldset>
      ${setup.teams.length < COLORS.length ? '<button class="quiet" id="add" data-act="add">Add a team</button>' : ''}
    </section>
    <fieldset>
      <legend>How to play</legend>
      <div class="options">
        ${option('radio', 'mode', 'hand', 'Actor holds phone', !forehead())}
        ${option('radio', 'mode', 'forehead', 'Phone on forehead', forehead())}
      </div>
      <p class="dim hint">${forehead()
        ? 'The guesser holds the phone to their forehead and the team acts. Tilt down for correct, up to pass.'
        : 'The actor reads the word and taps a button. The team guesses.'}</p>
    </fieldset>
    <fieldset>
      <legend><label for="seconds">Time per turn</label></legend>
      <div class="slider">
        <input type="range" id="seconds" name="seconds" min="30" max="300" step="15" value="${setup.seconds}" aria-valuetext="${clockText(setup.seconds)}">
        <output for="seconds">${duration(setup.seconds)}</output>
      </div>
    </fieldset>
    <fieldset>
      <legend>Turns per team</legend>
      <div class="options">${[1, 2, 3, 5, 8].map((n) => option('radio', 'rounds', n, n, n === setup.rounds)).join('')}</div>
    </fieldset>
    <fieldset>
      <legend>Words</legend>
      <div class="options">${CATEGORIES.map((c) => option('checkbox', 'cats', c.id, esc(c.name), setup.cats.includes(c.id))).join('')}</div>
    </fieldset>
    <div class="foot">
      ${setup.cats.length ? '' : '<p class="error" role="alert">Pick at least one word category.</p>'}
      <button class="primary" data-act="new" ${setup.cats.length ? '' : 'disabled'}>Start game</button>
    </div>`
}

const scoreList = (teams) => `
  <ol class="scores">${teams.map((t) => `
    <li ${teamStyle(game.teams.indexOf(t))}><span>${esc(t.name)}</span><span class="score">${t.score}</span></li>`).join('')}
  </ol>`

function readyScreen() {
  return `
    <p class="dim">Turn ${roundOf(game)} of ${game.rounds}</p>
    <div class="card" ${teamStyle(game.turn % game.teams.length)}>
      <h1 tabindex="-1">${esc(currentTeam(game).name)}</h1>
      <p>${forehead()
        ? 'Pick a guesser. They hold the phone upright on their forehead, screen facing the team. Tilt down for correct, up to pass.'
        : 'Pick an actor and hand them the phone. Nobody else on the team should see the screen.'}</p>
    </div>
    ${scoreList(game.teams)}
    <div class="foot">
      <button class="primary" data-act="go">${forehead() ? "I'm the guesser, get ready" : "I'm the actor, start the clock"}</button>
      <button class="quiet" data-act="quit">Quit game</button>
    </div>`
}

function cardBody() {
  if (paused) return '<h1 tabindex="-1">Paused</h1><p>The word is hidden until you carry on.</p>'
  if (leadUntil) return '<h1 tabindex="-1">Phone on forehead</h1><p class="score lead"></p>'
  if (flash) return `<h1 class="word" tabindex="-1">${flash === 'got' ? 'Correct' : 'Pass'}</h1><p>Hold the phone upright for the next word.</p>`
  const long = game.word.length > 14 || game.word.split(' ').some((w) => w.length > 8)
  return `<h1 class="word ${long ? 'long' : ''}" tabindex="-1">${esc(game.word)}</h1>
    ${forehead() && motionDenied ? '<p>Tilt is off because motion access was refused. Use the buttons.</p>' : ''}`
}

function playScreen() {
  const team = teamStyle(game.turn % game.teams.length)
  return `
    <div class="clock" ${team}><time role="timer"></time><div class="bar"><i></i></div>
      ${paused ? '' : '<button class="quiet" data-act="pause">Pause</button>'}
    </div>
    <div class="card ${!paused && !leadUntil && flash ? flash : ''}" ${team}>
      <span class="who">${esc(currentTeam(game).name)}</span>
      ${cardBody()}
    </div>
    ${paused
      ? '<div class="foot"><button class="primary" data-act="resume">Carry on</button><button class="quiet" data-act="quit">Quit game</button></div>'
      : leadUntil ? '' : `<div class="answers"><button data-act="skip" ${flash ? 'disabled' : ''}>Skip</button><button class="got" data-act="got" ${flash ? 'disabled' : ''}>Got it</button></div>`}`
}

function reviewScreen() {
  const points = game.results.filter((r) => r.got).length
  return `
    <header>
      <h1 tabindex="-1">${plural(points, 'point')}</h1>
      <p class="dim">for ${esc(currentTeam(game).name)}. Tap a word to change its result.</p>
    </header>
    <ul class="results">${game.results.map((r, i) => `
      <li><button id="result-${i}" data-act="toggle" data-i="${i}" aria-pressed="${r.got}"><span>${esc(r.word)}</span><b>${r.got ? 'Got it' : 'Missed'}</b></button></li>`).join('')}
    </ul>
    <div class="foot"><button class="primary" data-act="confirm">Save score</button></div>`
}

function overScreen() {
  const won = winners(game)
  const names = won.map((t) => esc(t.name))
  const title = won.length === 1 ? `${names[0]} wins` : "It's a tie"
  return `
    <div class="card" ${teamStyle(game.teams.indexOf(won[0]))}>
      <h1 tabindex="-1">${title}</h1>
      <p>${won.length === 1 ? 'With' : `${names.join(' and ')} finish on`} ${plural(won[0].score, 'point')}.</p>
    </div>
    ${scoreList([...game.teams].sort((a, b) => b.score - a.score))}
    <div class="foot">
      <button class="primary" data-act="new">Play again</button>
      <button class="quiet" data-act="setup">Change teams or settings</button>
    </div>`
}

const SCREENS = { ready: readyScreen, playing: playScreen, review: reviewScreen, over: overScreen }

function render() {
  const id = document.activeElement?.id
  app.innerHTML = game ? SCREENS[game.phase]() : setupScreen()
  if (game?.phase === 'playing') paintClock()
  // Redrawing drops focus: put it back, or move to the new screen's heading.
  const same = id && document.getElementById(id)
  if (same && same !== app) same.focus({ preventScroll: true })
  else app.querySelector('h1').focus({ preventScroll: true })
}

function update(next) {
  const newScreen = next?.phase !== game?.phase
  if (game?.phase === 'playing' && newScreen) keepAwake(false)
  if (next?.word && next.word !== game?.word) seen = [...seen.filter((w) => w !== next.word), next.word]
  game = next
  save()
  render()
  if (newScreen) {
    flash = null
    window.scrollTo(0, 0)
  }
}

// ---------- input ----------

function newGame() {
  const words = CATEGORIES.filter((c) => setup.cats.includes(c.id)).flatMap((c) => c.words)
  if (words.every((w) => seen.includes(w))) seen = seen.filter((w) => !words.includes(w))
  update(createGame({ ...setup, words, seen }))
}

const actions = {
  add() {
    setup.teams = [...setup.teams, `Team ${setup.teams.length + 1}`]
    save()
    render()
  },
  remove(i) {
    setup.teams = setup.teams.filter((_, n) => n !== i)
    save()
    render()
  },
  new: newGame,
  setup: () => update(null),
  quit: () => confirm('Quit this game? The scores will be lost.') && update(null),
  async go() {
    unlockAudio()
    if (forehead()) await askForMotion()
    if (game?.phase !== 'ready') return // double tap while the permission prompt was up
    update(startTurn(game))
    resume()
    render()
  },
  pause,
  async resume() {
    unlockAudio()
    if (forehead()) await askForMotion()
    if (!paused) return
    resume()
    render()
  },
  got() {
    if (!running()) return
    beep(880, 120)
    update(answer(game, true))
  },
  skip() {
    if (!running()) return
    beep(330, 120)
    update(answer(game, false))
  },
  toggle: (i) => update(toggleResult(game, i)),
  confirm: () => update(confirmTurn(game)),
}

app.addEventListener('click', (e) => {
  const button = e.target.closest('[data-act]')
  if (button) actions[button.dataset.act](Number(button.dataset.i))
})

app.addEventListener('input', (e) => {
  const { name, value, dataset } = e.target
  if (dataset.team) setup.teams[dataset.team] = value
  else if (name === 'cats') {
    setup.cats = [...app.querySelectorAll('[name=cats]:checked')].map((c) => c.value)
    render()
  } else if (name === 'mode') {
    setup.mode = value
    render()
  } else setup[name] = Number(value)
  if (name === 'seconds') {
    app.querySelector('output').textContent = duration(setup.seconds)
    e.target.setAttribute('aria-valuetext', clockText(setup.seconds))
  }
  save()
})

document.addEventListener('keydown', (e) => {
  if (!running() || flash || e.repeat) return
  if (e.key === 'ArrowRight') actions.got()
  if (e.key === 'ArrowLeft') actions.skip()
})

render()
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {})
