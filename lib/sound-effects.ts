export type SoundKind = "click" | "success" | "fail" | "transition" | "unlock"

/**
 * Un seul AudioContext pour tout le jeu. Avant, chaque clic créait un contexte :
 * Chrome finit par bloquer le son et les bruitages deviennent incohérents.
 * Les volumes restent bas pour ne pas couvrir la narration.
 */
let sharedContext: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null
  if (!sharedContext) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    try {
      sharedContext = new Ctor()
    } catch {
      return null
    }
  }
  if (sharedContext.state === "suspended") {
    void sharedContext.resume().catch(() => {})
  }
  return sharedContext
}

export const playSound = (type: SoundKind) => {
  if (typeof window === "undefined") return

  // Check if sounds are enabled
  try {
    const settings = localStorage.getItem("gameSettings")
    if (settings) {
      const parsed = JSON.parse(settings)
      if (parsed.soundEnabled === false) return
    }
  } catch {
    // Continue with default (sounds enabled)
  }

  const audioContext = getAudioContext()
  if (!audioContext) return

  try {
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)
    oscillator.type = "sine"

    const now = audioContext.currentTime

    switch (type) {
      case "click":
        oscillator.frequency.value = 720
        gainNode.gain.setValueAtTime(0.03, now)
        gainNode.gain.exponentialRampToValueAtTime(0.004, now + 0.07)
        oscillator.start(now)
        oscillator.stop(now + 0.07)
        break

      case "success":
        oscillator.frequency.value = 523.25
        gainNode.gain.setValueAtTime(0.055, now)
        oscillator.frequency.setValueAtTime(523.25, now)
        oscillator.frequency.setValueAtTime(659.25, now + 0.1)
        oscillator.frequency.setValueAtTime(783.99, now + 0.2)
        gainNode.gain.exponentialRampToValueAtTime(0.004, now + 0.3)
        oscillator.start(now)
        oscillator.stop(now + 0.3)
        break

      case "fail":
        oscillator.frequency.value = 190
        gainNode.gain.setValueAtTime(0.055, now)
        oscillator.frequency.exponentialRampToValueAtTime(105, now + 0.24)
        gainNode.gain.exponentialRampToValueAtTime(0.004, now + 0.24)
        oscillator.start(now)
        oscillator.stop(now + 0.24)
        break

      case "transition":
        // Glissando doux, sans le sifflement aigu qui sonnait comme un arc électrique.
        oscillator.frequency.value = 392
        gainNode.gain.setValueAtTime(0.028, now)
        oscillator.frequency.exponentialRampToValueAtTime(587.33, now + 0.14)
        gainNode.gain.exponentialRampToValueAtTime(0.004, now + 0.16)
        oscillator.start(now)
        oscillator.stop(now + 0.16)
        break

      case "unlock":
        oscillator.frequency.value = 329.63
        gainNode.gain.setValueAtTime(0.05, now)
        oscillator.frequency.setValueAtTime(329.63, now)
        oscillator.frequency.setValueAtTime(392, now + 0.1)
        oscillator.frequency.setValueAtTime(523.25, now + 0.2)
        oscillator.frequency.setValueAtTime(659.25, now + 0.3)
        gainNode.gain.exponentialRampToValueAtTime(0.004, now + 0.4)
        oscillator.start(now)
        oscillator.stop(now + 0.4)
        break
    }
  } catch {
    // Audio indisponible : le jeu continue sans bruitage.
  }
}
