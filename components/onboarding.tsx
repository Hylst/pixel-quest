"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { ArrowRight, ChevronLeft, Volume2, VolumeX } from "lucide-react"
import { playSound } from "@/lib/sound-effects"
import { getAmbientPlayer, stopAmbientPlayer } from "@/lib/ambient-music"

interface OnboardingProps {
  onComplete: () => void
}

// ---------------------------------------------------------------------------
// Screen definitions
// ---------------------------------------------------------------------------
interface Screen {
  id: string
  image: string
  imageAlt: string
  eyebrow?: string
  title: string
  titleAccent?: string          // portion of title to colour separately
  body: string[]                // paragraphs
  caption?: string              // small italic footer line
  cta: string
  overlay: "dark" | "warm" | "sepia" | "cool" | "magic" | "author"
  accentColor: "cyan" | "amber" | "fuchsia" | "emerald" | "rose"
}

const SCREENS: Screen[] = [
  {
    id: "title",
    image: "/pixel-quest/images/onboarding/01-title.webp",
    imageAlt: "Un univers de pixels et d'étoiles",
    eyebrow: "Bienvenue",
    title: "Pixel",
    titleAccent: "Quest",
    body: [
      "Il y a des histoires qui se jouent. Des jeux qui se racontent. Et parfois, les deux se confondent en quelque chose d'unique.",
      "Vous êtes sur le point de vivre l'un de ces moments.",
    ],
    cta: "Commencer",
    overlay: "dark",
    accentColor: "cyan",
  },
  {
    id: "gerard",
    image: "/pixel-quest/images/onboarding/02-gerard.webp",
    imageAlt: "Gérard dans son antre de gamer",
    eyebrow: "Le protagoniste",
    title: "Gérard,",
    titleAccent: "62 ans",
    body: [
      "Ancien développeur de jeux vidéo. Passionné, nostalgique, un peu bougon. Il a vu naître les premiers pixels sur les premiers écrans.",
      "Un soir, son vieux PC s'allume tout seul. Un message s'affiche : « Reviens jouer. » Il n'aurait pas dû cliquer.",
      "Le voilà aspiré à l'intérieur de ses propres souvenirs.",
    ],
    cta: "Son histoire",
    overlay: "warm",
    accentColor: "amber",
  },
  {
    id: "world",
    image: "/pixel-quest/images/onboarding/03-world.webp",
    imageAlt: "La carte du monde pixelisé",
    eyebrow: "Le monde",
    title: "Six univers,",
    titleAccent: "une vie",
    body: [
      "Des îles tropicales peuplées de singes parlants aux corridors sombres d'une station spatiale. Des collines de Lemmings aux grilles de lumière du TRON Grid.",
      "Chaque monde est un fragment de mémoire. Chaque chapitre, une porte vers le passé.",
      "La carte est vaste. Les énigmes sont cruelles. Les réponses, étonnamment humaines.",
    ],
    cta: "Explorer",
    overlay: "cool",
    accentColor: "cyan",
  },
  {
    id: "retro",
    image: "/pixel-quest/images/onboarding/04-retro-games.webp",
    imageAlt: "Les jeux qui ont marqué une génération",
    eyebrow: "Les inspirations",
    title: "Monkey Island.",
    titleAccent: "DOOM. TRON.",
    body: [
      "Gobliiins. Lemmings. Prince of Persia. Ces titres ne sont pas de simples décors, ils sont la chair même du récit.",
      "Chaque chapitre emprunte l'âme d'un jeu légendaire : ses mécaniques, son atmosphère, ses petites folies.",
      "Si vous les avez connus, vous sourirez. Si vous les découvrez, vous comprendrez pourquoi cette génération n'a jamais vraiment décroché.",
    ],
    cta: "La suite",
    overlay: "sepia",
    accentColor: "amber",
  },
  {
    id: "author",
    image: "/pixel-quest/images/onboarding/05-author.webp",
    imageAlt: "L'atelier de Geoffroy Streit",
    eyebrow: "L'auteur",
    title: "Geoffroy",
    titleAccent: "Streit",
    body: [
      "Adaptateur de littérature, de jeux de rôle et de code. Curieux de tout, spécialiste de rien, ou l'inverse.",
      "Pixel Quest est né d'une conviction simple : les meilleures histoires se trouvent à l'intersection des mondes. Entre un roman de gare et une campagne de D&D. Entre une fonction récursive et un personnage qui doute.",
      "Ce jeu est une lettre d'amour à ceux qui ont grandi avec un joystick dans une main et un livre dans l'autre.",
    ],
    caption: "Conçu et écrit par Geoffroy Streit, 2025",
    cta: "Son approche",
    overlay: "author",
    accentColor: "fuchsia",
  },
  {
    id: "craft",
    image: "/pixel-quest/images/onboarding/06-craft.webp",
    imageAlt: "Littérature, jeu de rôle et code réunis",
    eyebrow: "Le style",
    title: "Trois arts,",
    titleAccent: "un récit",
    body: [
      "La prose lyrique de la littérature. La liberté narrative du jeu de rôle. La précision élégante du code bien écrit.",
      "Pixel Quest tisse ces trois disciplines en une expérience unique, une aventure textuelle qui respire, des mécaniques qui racontent, une interface qui fait partie de l'histoire.",
    ],
    cta: "Continuer",
    overlay: "magic",
    accentColor: "fuchsia",
  },
  {
    id: "free",
    image: "/pixel-quest/images/onboarding/07-free.webp",
    imageAlt: "Un trésor accessible à tous",
    eyebrow: "Une promesse",
    title: "Libre.",
    titleAccent: "Gratuit. Pour toujours.",
    body: [
      "Pixel Quest est une app libre, gratuite, sans publicité, sans abonnement, sans piège. Elle le restera.",
      "Pas parce que c'est une stratégie. Parce que c'est une conviction. La culture ne devrait pas avoir de péage.",
      "Jouez. Offrez. Partagez. C'est tout ce qu'on vous demande.",
    ],
    cta: "On s'y met",
    overlay: "warm",
    accentColor: "emerald",
  },
  {
    id: "enter",
    image: "/pixel-quest/images/onboarding/08-enter.webp",
    imageAlt: "La porte vers l'aventure",
    eyebrow: "Chapitre 1",
    title: "L'aventure",
    titleAccent: "commence maintenant",
    body: [
      "Gérard vous attend de l'autre côté. L'île aux Singes n'est qu'à un clic.",
      "Bonne chance. Et surtout, prenez le temps de lire.",
    ],
    caption: "Pixel Quest · Conçu pour le plaisir",
    cta: "Entrer dans le jeu",
    overlay: "magic",
    accentColor: "cyan",
  },
]

// ---------------------------------------------------------------------------
// Overlay colour maps
// ---------------------------------------------------------------------------
const OVERLAY_BG: Record<Screen["overlay"], string> = {
  dark: "bg-black/60",
  warm: "bg-amber-950/50",
  sepia: "bg-amber-900/55",
  cool: "bg-slate-900/60",
  magic: "bg-indigo-950/60",
  author: "bg-gray-950/65",
}

const ACCENT_CLASSES: Record<Screen["accentColor"], { eyebrow: string; accent: string; dot: string; btn: string }> = {
  cyan: {
    eyebrow: "text-cyan-400 border-cyan-400/40",
    accent: "text-cyan-300",
    dot: "bg-cyan-400",
    btn: "from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-gray-900",
  },
  amber: {
    eyebrow: "text-amber-400 border-amber-400/40",
    accent: "text-amber-300",
    dot: "bg-amber-400",
    btn: "from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-gray-900",
  },
  fuchsia: {
    eyebrow: "text-fuchsia-400 border-fuchsia-400/40",
    accent: "text-fuchsia-300",
    dot: "bg-fuchsia-400",
    btn: "from-fuchsia-500 to-fuchsia-400 hover:from-fuchsia-400 hover:to-fuchsia-300 text-white",
  },
  emerald: {
    eyebrow: "text-emerald-400 border-emerald-400/40",
    accent: "text-emerald-300",
    dot: "bg-emerald-400",
    btn: "from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-gray-900",
  },
  rose: {
    eyebrow: "text-rose-400 border-rose-400/40",
    accent: "text-rose-300",
    dot: "bg-rose-400",
    btn: "from-rose-500 to-rose-400 hover:from-rose-400 hover:to-rose-300 text-white",
  },
}

// ---------------------------------------------------------------------------
// Particle canvas (background animation)
// ---------------------------------------------------------------------------
function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let w = canvas.width = window.innerWidth
    let h = canvas.height = window.innerHeight

    const resize = () => {
      w = canvas.width = window.innerWidth
      h = canvas.height = window.innerHeight
    }
    window.addEventListener("resize", resize)

    // Sparse pixel particles
    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: Math.random() * 2 + 1,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -Math.random() * 0.4 - 0.1,
      alpha: Math.random() * 0.5 + 0.1,
      color: ["#22d3ee", "#f59e0b", "#e879f9", "#6ee7b7"][Math.floor(Math.random() * 4)],
    }))

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      particles.forEach((p) => {
        ctx.globalAlpha = p.alpha
        ctx.fillStyle = p.color
        // pixel-art square dot
        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size)
        p.x += p.vx
        p.y += p.vy
        if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w }
        if (p.x < -4) p.x = w + 4
        if (p.x > w + 4) p.x = -4
      })
      ctx.globalAlpha = 1
      rafRef.current = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener("resize", resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-10"
      aria-hidden
    />
  )
}

// ---------------------------------------------------------------------------
// Scanline overlay
// ---------------------------------------------------------------------------
function Scanlines() {
  return (
    <div
      className="absolute inset-0 pointer-events-none z-20 opacity-[0.03]"
      style={{
        backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,1) 2px, rgba(0,0,0,1) 4px)",
      }}
      aria-hidden
    />
  )
}

// ---------------------------------------------------------------------------
// Single screen layout
// ---------------------------------------------------------------------------
function OnboardingScreen({
  screen,
  isVisible,
  onNext,
  onBack,
  isFirst,
  isLast,
  index,
  total,
  soundOn,
  onToggleSound,
}: {
  screen: Screen
  isVisible: boolean
  onNext: () => void
  onBack: () => void
  isFirst: boolean
  isLast: boolean
  index: number
  total: number
  soundOn: boolean
  onToggleSound: () => void
}) {
  const ac = ACCENT_CLASSES[screen.accentColor]
  const [textVisible, setTextVisible] = useState(false)

  // Stagger text in after image fades
  useEffect(() => {
    if (!isVisible) { setTextVisible(false); return }
    const t = setTimeout(() => setTextVisible(true), 300)
    return () => clearTimeout(t)
  }, [isVisible])

  return (
    <div
      className={`absolute inset-0 transition-opacity duration-700 ${isVisible ? "opacity-100" : "opacity-0 pointer-events-none"}`}
    >
      {/* Hero image */}
      <Image
        src={screen.image}
        alt={screen.imageAlt}
        fill
        className="object-cover"
        priority
        sizes="100vw"
      />

      {/* Overlay tint */}
      <div className={`absolute inset-0 ${OVERLAY_BG[screen.overlay]}`} />

      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,0.75)_100%)]" />

      {/* Content panel, bottom aligned */}
      <div
        className={`absolute inset-x-0 bottom-0 p-6 md:p-10 lg:p-14 transition-all duration-700 ${
          textVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
        }`}
      >
        {/* Glass card */}
        <div className="max-w-2xl mx-auto md:mx-0 backdrop-blur-md bg-black/55 border border-white/10 rounded-2xl p-6 md:p-8 shadow-2xl">

          {/* Eyebrow */}
          {screen.eyebrow && (
            <span className={`inline-block mb-3 px-3 py-1 rounded-full border text-xs font-mono tracking-widest uppercase ${ac.eyebrow}`}>
              {screen.eyebrow}
            </span>
          )}

          {/* Title */}
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight mb-4 text-balance">
            {screen.title}{" "}
            {screen.titleAccent && (
              <span className={ac.accent}>{screen.titleAccent}</span>
            )}
          </h2>

          {/* Body paragraphs, staggered */}
          <div className="space-y-3 mb-5">
            {screen.body.map((para, i) => (
              <p
                key={i}
                className="text-gray-200 leading-relaxed text-sm md:text-base transition-all duration-500"
                style={{
                  transitionDelay: textVisible ? `${i * 120}ms` : "0ms",
                  opacity: textVisible ? 1 : 0,
                  transform: textVisible ? "translateY(0)" : "translateY(8px)",
                }}
              >
                {para}
              </p>
            ))}
          </div>

          {/* Caption */}
          {screen.caption && (
            <p className="text-gray-500 text-xs italic mb-5">{screen.caption}</p>
          )}

          {/* Controls row */}
          <div className="flex items-center gap-4">
            {/* Back */}
            {!isFirst && (
              <button
                type="button"
                onClick={onBack}
                className="p-2.5 rounded-xl border border-white/20 text-white/60 hover:text-white hover:border-white/40 transition-all"
                aria-label="Retour"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}

            {/* Progress dots */}
            <div className="flex items-center gap-1.5 flex-1">
              {Array.from({ length: total }).map((_, i) => (
                <div
                  key={i}
                  className={`rounded-full transition-all duration-300 ${
                    i === index
                      ? `w-6 h-2 ${ac.dot}`
                      : i < index
                      ? `w-2 h-2 ${ac.dot} opacity-50`
                      : "w-2 h-2 bg-white/20"
                  }`}
                />
              ))}
            </div>

            {/* Sound toggle */}
            <button
              type="button"
              onClick={onToggleSound}
              className="p-2.5 rounded-xl border border-white/20 text-white/60 hover:text-white hover:border-white/40 transition-all"
              aria-label={soundOn ? "Couper la musique" : "Activer la musique"}
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* CTA */}
            <button
              type="button"
              onClick={onNext}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r font-semibold text-sm transition-all hover:scale-[1.03] shadow-lg ${ac.btn}`}
            >
              {screen.cta}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export function Onboarding({ onComplete }: OnboardingProps) {
  const [current, setCurrent] = useState(0)
  const [soundOn, setSoundOn] = useState(() => {
    try {
      const raw = localStorage.getItem("gameSettings")
      if (!raw) return true
      return JSON.parse(raw).soundEnabled !== false
    } catch {
      return true
    }
  })
  const playerRef = useRef(getAmbientPlayer())

  // Start music on mount (requires user gesture, triggered by first render after interaction)
  useEffect(() => {
    // Attempt to start; browsers may block until interaction.
    // Le reglage « son » existant est respecte des le montage.
    if (soundOn) playerRef.current.start(0.06)
    return () => {
      playerRef.current.fadeOut(1.5)
    }
    // On ne relance pas la musique a chaque bascule : le bouton son s'en charge.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleNext = useCallback(() => {
    if (current === SCREENS.length - 1) {
      playSound("unlock")
      playerRef.current.fadeOut(0.5)
      setTimeout(() => {
        stopAmbientPlayer()
        onComplete()
      }, 600)
      return
    }
    playSound("click")
    setCurrent((c) => c + 1)
  }, [current, onComplete])

  const handleBack = useCallback(() => {
    if (current === 0) return
    playSound("click")
    setCurrent((c) => c - 1)
  }, [current])

  const handleToggleSound = () => {
    const next = !soundOn
    setSoundOn(next)
    if (next) {
      playerRef.current.start(0.06)
    } else {
      playerRef.current.fadeOut(0.5)
    }
    try {
      const raw = localStorage.getItem("gameSettings")
      const parsed = raw ? JSON.parse(raw) : {}
      localStorage.setItem("gameSettings", JSON.stringify({ ...parsed, soundEnabled: next }))
    } catch {
      // Le reglage reste local a l'onboarding si le stockage refuse.
    }
  }

  // Also start on first user interaction (needed on mobile / strict browsers)
  const handleFirstInteraction = useCallback(() => {
    if (soundOn) playerRef.current.start(0.06)
  }, [soundOn])

  const handleSkip = () => {
    playSound("transition")
    playerRef.current.fadeOut(0.3)
    setTimeout(() => {
      stopAmbientPlayer()
      onComplete()
    }, 400)
  }

  return (
    <div
      className="relative min-h-screen bg-black overflow-hidden"
      onClick={handleFirstInteraction}
      onKeyDown={(e) => e.key === "ArrowRight" && handleNext()}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: wrapper needs focus for keyboard nav
      tabIndex={0}
    >
      <ParticleCanvas />
      <Scanlines />

      {/* Skip button, top right */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute top-5 right-5 z-50 px-3 py-1.5 rounded-lg border border-white/20 text-white/50 hover:text-white hover:border-white/40 text-xs font-mono tracking-widest uppercase transition-all"
      >
        Passer
      </button>

      {/* Screen number, top left */}
      <div className="absolute top-5 left-5 z-50 font-mono text-white/30 text-xs tracking-widest">
        {String(current + 1).padStart(2, "0")}&nbsp;/&nbsp;{String(SCREENS.length).padStart(2, "0")}
      </div>

      {/* All screens stacked, only current is visible */}
      {SCREENS.map((screen, i) => (
        <OnboardingScreen
          key={screen.id}
          screen={screen}
          isVisible={i === current}
          onNext={handleNext}
          onBack={handleBack}
          isFirst={i === 0}
          isLast={i === SCREENS.length - 1}
          index={current}
          total={SCREENS.length}
          soundOn={soundOn}
          onToggleSound={handleToggleSound}
        />
      ))}
    </div>
  )
}
