export const playSound = (type: "click" | "success" | "fail" | "transition" | "unlock") => {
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

  try {
    const audioContext = new (
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    )()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    switch (type) {
      case "click":
        oscillator.frequency.value = 800
        gainNode.gain.setValueAtTime(0.08, audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.08)
        oscillator.start(audioContext.currentTime)
        oscillator.stop(audioContext.currentTime + 0.08)
        break

      case "success":
        oscillator.frequency.value = 523.25
        gainNode.gain.setValueAtTime(0.15, audioContext.currentTime)
        oscillator.start(audioContext.currentTime)
        oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime)
        oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1)
        oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2)
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3)
        oscillator.stop(audioContext.currentTime + 0.3)
        break

      case "fail":
        oscillator.frequency.value = 200
        gainNode.gain.setValueAtTime(0.15, audioContext.currentTime)
        oscillator.start(audioContext.currentTime)
        oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.25)
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.25)
        oscillator.stop(audioContext.currentTime + 0.25)
        break

      case "transition":
        oscillator.frequency.value = 440
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
        oscillator.start(audioContext.currentTime)
        oscillator.frequency.exponentialRampToValueAtTime(880, audioContext.currentTime + 0.15)
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15)
        oscillator.stop(audioContext.currentTime + 0.15)
        break

      case "unlock":
        oscillator.frequency.value = 329.63
        gainNode.gain.setValueAtTime(0.15, audioContext.currentTime)
        oscillator.start(audioContext.currentTime)
        oscillator.frequency.setValueAtTime(329.63, audioContext.currentTime)
        oscillator.frequency.setValueAtTime(392, audioContext.currentTime + 0.1)
        oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime + 0.2)
        oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.3)
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4)
        oscillator.stop(audioContext.currentTime + 0.4)
        break
    }
  } catch (error) {
    // Silently fail if audio context is not available
    console.warn("Audio not available:", error)
  }
}
