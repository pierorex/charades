// Turns deviceorientation angles into "got" (tilt down) and "skip" (tilt up).
const rad = Math.PI / 180

// Which way the screen points: 1 ceiling, 0 upright (portrait or landscape), -1 floor.
export const facing = (beta, gamma) => Math.cos(beta * rad) * Math.cos(gamma * rad)

export function createTilt() {
  let ready = false // must be held upright before each tilt
  return (beta, gamma) => {
    const f = facing(beta, gamma)
    let action = null
    if (ready && Math.abs(f) > 0.7) {
      action = f < 0 ? 'got' : 'skip'
      ready = false
    } else if (Math.abs(f) < 0.4) ready = true
    return { action, ready }
  }
}
