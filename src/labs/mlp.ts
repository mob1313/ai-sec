export type Sample = { pixels: number[]; label: number }

const TEMPLATES: Record<number, string[]> = {
  0: ['00111100', '01100110', '01000010', '01000010', '01000010', '01000010', '01100110', '00111100'],
  1: ['00011000', '00111000', '00011000', '00011000', '00011000', '00011000', '00011000', '00111100'],
  2: ['00111100', '01000010', '00000010', '00000100', '00011000', '00100000', '01000000', '01111110'],
  3: ['00111100', '01000010', '00000010', '00011100', '00000010', '00000010', '01000010', '00111100'],
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function templatePixels(digit: number): number[] {
  return TEMPLATES[digit].join('').split('').map((b) => (b === '1' ? 1 : 0))
}

export function makeDataset(seed = 7): Sample[] {
  const rand = mulberry32(seed)
  const data: Sample[] = []
  for (let label = 0; label < 4; label++) {
    const base = templatePixels(label)
    for (let n = 0; n < 18; n++) {
      const pixels = base.map((v) => {
        const flipped = rand() < 0.04 ? 1 - v : v
        return Math.min(1, Math.max(0, flipped + (rand() - 0.5) * 0.08))
      })
      data.push({ pixels, label })
    }
  }
  return data
}

type Net = {
  w1: number[][]
  b1: number[]
  w2: number[][]
  b2: number[]
}

function zeros(n: number) {
  return Array.from({ length: n }, () => 0)
}

export function createNet(seed = 3): Net {
  const rand = mulberry32(seed)
  const w1 = Array.from({ length: 16 }, () => Array.from({ length: 64 }, () => (rand() - 0.5) * 0.4))
  const w2 = Array.from({ length: 4 }, () => Array.from({ length: 16 }, () => (rand() - 0.5) * 0.4))
  return { w1, b1: zeros(16), w2, b2: zeros(4) }
}

function relu(x: number) {
  return x > 0 ? x : 0
}

export function forward(net: Net, x: number[]) {
  const h = net.b1.map((b, i) => relu(b + net.w1[i].reduce((s, w, j) => s + w * x[j], 0)))
  const logits = net.b2.map((b, i) => b + net.w2[i].reduce((s, w, j) => s + w * h[j], 0))
  const max = Math.max(...logits)
  const exps = logits.map((v) => Math.exp(v - max))
  const sum = exps.reduce((a, b) => a + b, 0)
  const probs = exps.map((v) => v / sum)
  return { h, logits, probs }
}

export function predict(net: Net, x: number[]) {
  const { probs } = forward(net, x)
  let best = 0
  for (let i = 1; i < probs.length; i++) if (probs[i] > probs[best]) best = i
  return { label: best, probs }
}

export function train(net: Net, data: Sample[], epochs = 40, lr = 0.08) {
  for (let e = 0; e < epochs; e++) {
    for (const sample of data) {
      const x = sample.pixels
      const { h, probs } = forward(net, x)
      const dLogits = probs.map((p, i) => p - (i === sample.label ? 1 : 0))
      const dH = zeros(16)
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 16; j++) {
          dH[j] += net.w2[i][j] * dLogits[i]
          net.w2[i][j] -= lr * dLogits[i] * h[j]
        }
        net.b2[i] -= lr * dLogits[i]
      }
      for (let j = 0; j < 16; j++) {
        const g = h[j] > 0 ? dH[j] : 0
        for (let k = 0; k < 64; k++) net.w1[j][k] -= lr * g * x[k]
        net.b1[j] -= lr * g
      }
    }
  }
  return net
}

export function accuracy(net: Net, data: Sample[]) {
  const correct = data.filter((s) => predict(net, s.pixels).label === s.label).length
  return correct / data.length
}

/** Gradient of cross-entropy loss w.r.t. input pixels, then one FGSM step. */
export function fgsm(net: Net, x: number[], label: number, epsilon: number) {
  const { h, probs } = forward(net, x)
  const dLogits = probs.map((p, i) => p - (i === label ? 1 : 0))
  const dH = zeros(16)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 16; j++) dH[j] += net.w2[i][j] * dLogits[i]
  const grad = zeros(64)
  for (let j = 0; j < 16; j++) {
    if (h[j] <= 0) continue
    for (let k = 0; k < 64; k++) grad[k] += net.w1[j][k] * dH[j]
  }
  const adv = x.map((v, i) => Math.min(1, Math.max(0, v + epsilon * Math.sign(grad[i] || 0))))
  return { adv, grad }
}

export function linf(a: number[], b: number[]) {
  return Math.max(...a.map((v, i) => Math.abs(v - b[i])))
}
