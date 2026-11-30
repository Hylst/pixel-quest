// Visual effects library for enhanced game feedback

export type ParticleType = "success" | "fail" | "sparkle" | "explosion" | "coin" | "magic"

interface Particle {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  life: number
  emoji: string
  size: number
}

let particleId = 0

export function createParticles(
  type: ParticleType,
  count: number,
  x: number,
  y: number
): Particle[] {
  const particles: Particle[] = []
  
  const emojiMap: Record<ParticleType, string[]> = {
    success: ["✨", "⭐", "💫", "🌟"],
    fail: ["💥", "💢", "😵", "💨"],
    sparkle: ["✨", "💫", "⚡"],
    explosion: ["💥", "🔥", "💨"],
    coin: ["🪙", "💰", "💎"],
    magic: ["✨", "💫", "🌟", "🔮"]
  }

  const emojis = emojiMap[type]

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count
    const speed = 2 + Math.random() * 3
    
    particles.push({
      id: particleId++,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2, // Bias upward
      life: 1,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      size: 20 + Math.random() * 20
    })
  }

  return particles
}

export function screenShake(intensity: "light" | "medium" | "heavy" = "medium") {
  const duration = intensity === "light" ? 200 : intensity === "medium" ? 400 : 600
  const magnitude = intensity === "light" ? 4 : intensity === "medium" ? 8 : 12

  const body = document.body
  const originalTransform = body.style.transform

  let startTime = Date.now()
  
  const shake = () => {
    const elapsed = Date.now() - startTime
    const progress = elapsed / duration

    if (progress >= 1) {
      body.style.transform = originalTransform
      return
    }

    const x = (Math.random() - 0.5) * magnitude * (1 - progress)
    const y = (Math.random() - 0.5) * magnitude * (1 - progress)
    body.style.transform = `translate(${x}px, ${y}px)`

    requestAnimationFrame(shake)
  }

  shake()
}

export function flashScreen(color: string, duration: number = 200) {
  const flash = document.createElement("div")
  flash.style.cssText = `
    position: fixed;
    inset: 0;
    background: ${color};
    pointer-events: none;
    z-index: 9999;
    animation: flash ${duration}ms ease-out;
  `

  const style = document.createElement("style")
  style.textContent = `
    @keyframes flash {
      0% { opacity: 0.8; }
      100% { opacity: 0; }
    }
  `

  document.head.appendChild(style)
  document.body.appendChild(flash)

  setTimeout(() => {
    document.body.removeChild(flash)
    document.head.removeChild(style)
  }, duration)
}

export function createFloatingText(text: string, x: number, y: number, color: string = "#22d3ee") {
  const element = document.createElement("div")
  element.textContent = text
  element.style.cssText = `
    position: fixed;
    left: ${x}px;
    top: ${y}px;
    color: ${color};
    font-size: 24px;
    font-weight: bold;
    pointer-events: none;
    z-index: 9998;
    text-shadow: 0 0 10px ${color};
    animation: floatUp 1s ease-out forwards;
  `

  const style = document.createElement("style")
  style.textContent = `
    @keyframes floatUp {
      0% {
        transform: translateY(0) scale(1);
        opacity: 1;
      }
      100% {
        transform: translateY(-80px) scale(1.5);
        opacity: 0;
      }
    }
  `

  document.head.appendChild(style)
  document.body.appendChild(element)

  setTimeout(() => {
    document.body.removeChild(element)
    document.head.removeChild(style)
  }, 1000)
}

export function slowMotion(duration: number = 1000) {
  const root = document.documentElement
  root.style.setProperty("--time-scale", "0.3")

  setTimeout(() => {
    root.style.setProperty("--time-scale", "1")
  }, duration)
}

// Confetti explosion
export function confetti(count: number = 50) {
  const colors = ["#22d3ee", "#a855f7", "#f59e0b", "#ef4444", "#10b981"]
  const container = document.createElement("div")
  container.style.cssText = `
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 9997;
    overflow: hidden;
  `

  for (let i = 0; i < count; i++) {
    const piece = document.createElement("div")
    const size = 8 + Math.random() * 8
    const color = colors[Math.floor(Math.random() * colors.length)]
    const startX = Math.random() * 100
    const rotation = Math.random() * 720 - 360
    const duration = 2000 + Math.random() * 1000

    piece.style.cssText = `
      position: absolute;
      left: ${startX}%;
      top: -20px;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      animation: fall ${duration}ms ease-in forwards;
      transform: rotate(${rotation}deg);
    `

    container.appendChild(piece)
  }

  const style = document.createElement("style")
  style.textContent = `
    @keyframes fall {
      0% {
        transform: translateY(0) rotate(0deg);
        opacity: 1;
      }
      100% {
        transform: translateY(100vh) rotate(720deg);
        opacity: 0;
      }
    }
  `

  document.head.appendChild(style)
  document.body.appendChild(container)

  setTimeout(() => {
    document.body.removeChild(container)
    document.head.removeChild(style)
  }, 4000)
}
