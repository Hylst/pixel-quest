/**
 * Ambient music engine using Web Audio API.
 * Generates a looping atmospheric soundtrack procedurally, no file dependencies.
 */

export class AmbientMusicPlayer {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private nodes: AudioNode[] = []
  private running = false
  private intervals: ReturnType<typeof setInterval>[] = []

  start(volume = 0.07) {
    if (typeof window === "undefined") return
    if (this.running) {
      // Le contexte cree au montage peut rester suspendu tant que le premier
      // geste utilisateur n'a pas eu lieu. On le relance explicitement.
      if (this.ctx?.state === "suspended") void this.ctx.resume().catch(() => {})
      // Apres une extinction, le gain maitre est a zero : on le remonte pour
      // que le bouton son puisse rallumer l'ambiance.
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime
        const gain = this.masterGain.gain
        if (typeof gain.cancelAndHoldAtTime === "function") gain.cancelAndHoldAtTime(now)
        else {
          gain.cancelScheduledValues(now)
          gain.setValueAtTime(gain.value, now)
        }
        gain.linearRampToValueAtTime(volume, now + 0.4)
      }
      return
    }
    try {
      this.ctx = new (
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      )()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime)
      this.masterGain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 3)
      this.masterGain.connect(this.ctx.destination)
      this.running = true
      this.buildDrone()
      this.buildPad()
      this.buildArpeggio()
      this.buildSubBass()
    } catch {
      // Audio not available, silent fail
    }
  }

  private buildDrone() {
    if (!this.ctx || !this.masterGain) return
    // Slow evolving drone on C2
    const freqs = [65.4, 130.8, 196.0]
    freqs.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator()
      const gain = this.ctx!.createGain()
      const lfo = this.ctx!.createOscillator()
      const lfoGain = this.ctx!.createGain()

      osc.type = "sine"
      osc.frequency.value = freq
      gain.gain.value = 0.08 / (i + 1)

      lfo.frequency.value = 0.08 + i * 0.03
      lfoGain.gain.value = freq * 0.004

      lfo.connect(lfoGain)
      lfoGain.connect(osc.frequency)
      osc.connect(gain)
      gain.connect(this.masterGain!)

      osc.start()
      lfo.start()
      this.nodes.push(osc, gain, lfo, lfoGain)
    })
  }

  private buildPad() {
    if (!this.ctx || !this.masterGain) return
    // Slow evolving chord pad, Cm add9
    const chordFreqs = [130.8, 155.6, 185.0, 220.0, 261.6]
    chordFreqs.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator()
      const gain = this.ctx!.createGain()
      const filter = this.ctx!.createBiquadFilter()

      osc.type = "triangle"
      osc.frequency.value = freq * 2
      filter.type = "lowpass"
      filter.frequency.value = 600
      filter.Q.value = 1.4
      gain.gain.value = 0.022

      // Slow vibrato
      const vib = this.ctx!.createOscillator()
      const vibGain = this.ctx!.createGain()
      vib.frequency.value = 0.3 + i * 0.05
      vibGain.gain.value = freq * 0.003
      vib.connect(vibGain)
      vibGain.connect(osc.frequency)

      osc.connect(filter)
      filter.connect(gain)
      gain.connect(this.masterGain!)

      osc.start(this.ctx!.currentTime + i * 0.4)
      vib.start()
      this.nodes.push(osc, gain, filter, vib, vibGain)
    })
  }

  private buildArpeggio() {
    if (!this.ctx || !this.masterGain) return
    // Soft repeating pixel-melody arpeggio
    const scale = [261.6, 311.1, 370.0, 440.0, 523.2, 622.2, 740.0]
    let step = 0

    const play = () => {
      if (!this.ctx || !this.masterGain || !this.running) return
      const freq = scale[step % scale.length]
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      const filter = this.ctx.createBiquadFilter()

      // Triangle + filtre : un carillon doux au lieu du carré électrique.
      osc.type = "triangle"
      osc.frequency.value = freq
      filter.type = "lowpass"
      filter.frequency.value = 1400
      gain.gain.setValueAtTime(0.01, this.ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.45)

      osc.connect(filter)
      filter.connect(gain)
      gain.connect(this.masterGain)
      osc.start(this.ctx.currentTime)
      osc.stop(this.ctx.currentTime + 0.45)
      step++
    }

    const id = setInterval(play, 900)
    this.intervals.push(id)
  }

  private buildSubBass() {
    if (!this.ctx || !this.masterGain) return
    // Slow sub-bass pulse on root note
    const play = () => {
      if (!this.ctx || !this.masterGain || !this.running) return
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      const filter = this.ctx.createBiquadFilter()

      osc.type = "sine"
      osc.frequency.value = 65.4
      filter.type = "lowpass"
      filter.frequency.value = 120
      gain.gain.setValueAtTime(0.07, this.ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.8)

      osc.connect(filter)
      filter.connect(gain)
      gain.connect(this.masterGain)
      osc.start(this.ctx.currentTime)
      osc.stop(this.ctx.currentTime + 1.9)
    }

    const id = setInterval(play, 5120)
    this.intervals.push(id)
    play()
  }

  fadeOut(duration = 2) {
    if (!this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    const gain = this.masterGain.gain
    if (typeof gain.cancelAndHoldAtTime === "function") gain.cancelAndHoldAtTime(now)
    else {
      gain.cancelScheduledValues(now)
      gain.setValueAtTime(gain.value, now)
    }
    gain.linearRampToValueAtTime(0, now + duration)
  }

  stop() {
    this.running = false
    this.intervals.forEach(clearInterval)
    this.intervals = []
    try {
      this.nodes.forEach((n) => {
        try {
          ;(n as OscillatorNode).stop?.()
        } catch {}
      })
      this.ctx?.close()
    } catch {}
    this.nodes = []
    this.ctx = null
    this.masterGain = null
  }
}

// Singleton for the onboarding sequence
let _player: AmbientMusicPlayer | null = null

export function getAmbientPlayer(): AmbientMusicPlayer {
  if (!_player) _player = new AmbientMusicPlayer()
  return _player
}

export function stopAmbientPlayer() {
  _player?.stop()
  _player = null
}
