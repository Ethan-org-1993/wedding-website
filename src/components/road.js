// Paints a watercolour road through a list of waypoints. Everything is drawn
// once to an off-screen sheet, then copied across as the guest scrolls.

function random(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

// Every curve leaves and arrives vertically, so y only ever increases: that
// lets the car's position be looked up directly from the scroll position.
export function samplePath(points, step = 5) {
  const out = []
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i]
    const [x1, y1] = points[i + 1]
    const mid = (y1 - y0) * 0.5
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / step))
    for (let k = i ? 1 : 0; k <= n; k++) {
      const t = k / n
      const u = 1 - t
      out.push([
        x0 * (u * u * u + 3 * u * u * t) + x1 * (3 * u * t * t + t * t * t),
        y0 * u * u * u + 3 * (y0 + mid) * u * u * t + 3 * (y1 - mid) * u * t * t + y1 * t * t * t,
      ])
    }
  }
  return out
}

export function xAt(samples, y) {
  let lo = 0
  let hi = samples.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (samples[mid][1] < y) lo = mid
    else hi = mid
  }
  const [xa, ya] = samples[lo]
  const [xb, yb] = samples[hi]
  return xa + (xb - xa) * Math.min(1, Math.max(0, (y - ya) / (yb - ya || 1)))
}

function wobble(rand, n, every, size) {
  const knots = Array.from({ length: Math.ceil(n / every) + 2 }, () => (rand() - 0.5) * 2 * size)
  return (i) => {
    const k = Math.floor(i / every)
    const t = (i % every) / every
    const s = t * t * (3 - 2 * t)
    return knots[k] * (1 - s) + knots[k + 1] * s
  }
}

export function paintRoad(samples, width, height, roadWidth, scale) {
  const sheet = document.createElement('canvas')
  sheet.width = Math.round(width * scale)
  sheet.height = Math.round(height * scale)
  const ctx = sheet.getContext('2d')
  ctx.scale(scale, scale)
  const rand = random(1206)
  const n = samples.length

  const normals = samples.map((_, i) => {
    const a = samples[Math.max(0, i - 1)]
    const b = samples[Math.min(n - 1, i + 1)]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
  })

  // The road swells and narrows as a loaded brush would
  const breadth = ((f) => (i) => 1 + f(i))(wobble(rand, n, 60, 0.2))

  const band = (half, rough, dx = 0, dy = 0) => {
    const slow = [wobble(rand, n, 41, rough), wobble(rand, n, 29, rough)]
    const fast = [wobble(rand, n, 6, rough * 0.35), wobble(rand, n, 6, rough * 0.35)]
    const taper = (i) => Math.min(1, 0.35 + i / 22) * breadth(i)
    const path = new Path2D()
    for (let i = 0; i < n; i++) {
      const r = half * taper(i) + slow[0](i) + fast[0](i)
      path.lineTo(samples[i][0] + normals[i][0] * r + dx, samples[i][1] + normals[i][1] * r + dy)
    }
    for (let i = n - 1; i >= 0; i--) {
      const r = half * taper(i) + slow[1](i) + fast[1](i)
      path.lineTo(samples[i][0] - normals[i][0] * r + dx, samples[i][1] - normals[i][1] * r + dy)
    }
    path.closePath()
    return path
  }

  const w = roadWidth
  // Damp grass either side, heavier on the shaded edge
  for (let k = 0; k < 10; k++) {
    ctx.fillStyle = `rgba(${156 - k * 4}, ${180 - k * 3}, 116, 0.05)`
    ctx.fill(band(w * (0.42 + k * 0.05), w * 0.5, w * 0.1 * (k % 3), w * 0.16))
  }
  // Lift the green out so the road stays clean
  ctx.globalCompositeOperation = 'destination-out'
  ctx.fillStyle = 'rgba(0,0,0,0.85)'
  ctx.fill(band(w * 0.46, w * 0.05))
  ctx.globalCompositeOperation = 'source-over'
  // Thin glazes of sand
  for (let k = 0; k < 9; k++) {
    ctx.fillStyle = `rgba(${232 - k * 2}, ${204 - k * 3}, ${168 - k * 3}, 0.075)`
    ctx.fill(band(w * (0.52 - k * 0.022), w * 0.13, (k % 3 - 1) * w * 0.05))
  }
  // Pigment gathers where the wash dries
  for (let k = 0; k < 4; k++) {
    ctx.strokeStyle = 'rgba(178, 136, 94, 0.075)'
    ctx.lineWidth = w * (0.015 + k * 0.02)
    ctx.stroke(band(w * 0.48, w * 0.1))
  }
  // Tufts along the verge
  for (let i = 12; i < n - 30; i += 2) {
    if (rand() > 0.5) continue
    const side = rand() > 0.42 ? -1 : 1
    const r = w * (0.5 + rand() * 0.16)
    const x = samples[i][0] + normals[i][0] * r * side
    const y = samples[i][1] + normals[i][1] * r * side
    const h = w * (0.05 + rand() * 0.11)
    ctx.strokeStyle = `rgba(${96 + rand() * 40}, ${128 + rand() * 30}, 78, ${0.14 + rand() * 0.24})`
    ctx.lineWidth = 0.8 + rand()
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x, y - h * 0.6, x + (rand() - 0.5) * h, y - h)
    ctx.stroke()
  }
  // Brush runs dry at the end of the road
  const [, endY] = samples[n - 1]
  const dryness = ctx.createLinearGradient(0, endY - w * 3.4, 0, endY - w * 0.4)
  dryness.addColorStop(0, 'rgba(0,0,0,0)')
  dryness.addColorStop(1, 'rgba(0,0,0,1)')
  ctx.globalCompositeOperation = 'destination-out'
  ctx.fillStyle = dryness
  ctx.fillRect(0, endY - w * 3.4, width, height)
  // Paper grain showing through
  const grain = document.createElement('canvas')
  grain.width = grain.height = 220
  const g = grain.getContext('2d')
  for (let k = 0; k < 5200; k++) {
    g.fillStyle = `rgba(0,0,0,${rand() * 0.22})`
    g.fillRect(rand() * 220, rand() * 220, 1 + rand() * 2, 1 + rand())
  }
  ctx.globalCompositeOperation = 'destination-out'
  ctx.fillStyle = ctx.createPattern(grain, 'repeat')
  ctx.fillRect(0, 0, width, height)
  return sheet
}

// Copies the sheet across down to `front`, with a soft wet edge.
export function createBrush(canvas, sheet, scale) {
  canvas.width = sheet.width
  canvas.height = sheet.height
  const ctx = canvas.getContext('2d')
  const W = sheet.width
  const H = sheet.height
  const soft = Math.round(260 * scale)
  const slice = Math.max(4, Math.round(6 * scale))
  let dry = 0
  return (front) => {
    const end = Math.min(H + soft, Math.round(front * scale))
    const solid = Math.min(H, Math.max(dry, end - soft))
    if (solid > dry) {
      ctx.clearRect(0, dry, W, solid - dry)
      ctx.drawImage(sheet, 0, dry, W, solid - dry, 0, dry, W, solid - dry)
      dry = solid
    }
    const stop = Math.min(H, end)
    if (stop <= dry) return
    ctx.clearRect(0, dry, W, stop - dry)
    for (let y = dry; y < stop; y += slice) {
      const h = Math.min(slice, stop - y)
      const t = Math.min(1, Math.max(0, (end - y) / soft))
      ctx.globalAlpha = t * t * (3 - 2 * t)
      ctx.drawImage(sheet, 0, y, W, h, 0, y, W, h)
    }
    ctx.globalAlpha = 1
  }
}
