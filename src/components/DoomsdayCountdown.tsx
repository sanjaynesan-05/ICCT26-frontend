import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'
import DoomsdayBackdrop from './DoomsdayBackdrop'
import { useDoomsdayCountdown } from '../hooks/useDoomsdayCountdown'

interface DoomsdayCountdownProps {
  /** ISO date/time the countdown counts down to. */
  targetDate: string
}

interface AudioRig {
  ctx: AudioContext
  master: GainNode
  tickBuffer: AudioBuffer
}

/** Short brown-noise burst used as the body of the mechanical tick. */
const createTickBuffer = (ctx: AudioContext): AudioBuffer => {
  const seconds = 0.14
  const length = Math.floor(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let smoothed = 0

  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1
    smoothed = 0.82 * smoothed + 0.18 * white
    const decay = Math.pow(1 - i / length, 3)
    data[i] = (white * 0.6 + smoothed * 0.8) * decay
  }

  return buffer
}

/** Continuous low stadium ambience — deliberately quiet. */
const createAmbienceBuffer = (ctx: AudioContext): AudioBuffer => {
  const seconds = 3
  const length = Math.floor(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let smoothed = 0

  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1
    smoothed = 0.97 * smoothed + 0.03 * white
    data[i] = smoothed
  }

  return buffer
}

/** One crisp mechanical clock tick, synthesised on demand. */
const playTick = (rig: AudioRig) => {
  const { ctx, master, tickBuffer } = rig
  const now = ctx.currentTime

  const noise = ctx.createBufferSource()
  noise.buffer = tickBuffer
  const band = ctx.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = 2400
  band.Q.value = 1.1
  const noiseGain = ctx.createGain()
  noiseGain.gain.setValueAtTime(0.0001, now)
  noiseGain.gain.exponentialRampToValueAtTime(0.32, now + 0.006)
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09)
  noise.connect(band)
  band.connect(noiseGain)
  noiseGain.connect(master)
  noise.start(now)
  noise.stop(now + 0.14)

  const wood = ctx.createOscillator()
  wood.type = 'triangle'
  wood.frequency.setValueAtTime(720, now)
  wood.frequency.exponentialRampToValueAtTime(220, now + 0.05)
  const woodGain = ctx.createGain()
  woodGain.gain.setValueAtTime(0.16, now)
  woodGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07)
  wood.connect(woodGain)
  woodGain.connect(master)
  wood.start(now)
  wood.stop(now + 0.08)
}

/** Clock ticking + faint stadium air, created only after a user gesture. */
const createAudioRig = (): AudioRig | null => {
  const AudioCtor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtor) return null

  const ctx = new AudioCtor()

  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)

  // Low, filtered stadium air
  const ambience = ctx.createBufferSource()
  ambience.buffer = createAmbienceBuffer(ctx)
  ambience.loop = true
  const airFilter = ctx.createBiquadFilter()
  airFilter.type = 'lowpass'
  airFilter.frequency.value = 240
  const airGain = ctx.createGain()
  airGain.gain.value = 0.06
  ambience.connect(airFilter)
  airFilter.connect(airGain)
  airGain.connect(master)
  ambience.start()

  // Faint low drone under the ticking
  const drone = ctx.createOscillator()
  drone.type = 'sine'
  drone.frequency.value = 54
  const droneGain = ctx.createGain()
  droneGain.gain.value = 0.035
  drone.connect(droneGain)
  droneGain.connect(master)
  drone.start()

  void ctx.resume().catch(() => undefined)
  master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.35)

  return { ctx, master, tickBuffer: createTickBuffer(ctx) }
}

/** One two-digit unit with a subtle rolling transition. */
const CountdownValue = ({ value }: { value: number }) => {
  const text = String(value).padStart(2, '0')

  return (
    <span
      className="relative inline-flex items-center justify-center overflow-hidden leading-none"
      style={{ width: '2ch' }}
    >
      <span className="invisible block leading-none" aria-hidden="true">
        00
      </span>
      <AnimatePresence initial={false}>
        <motion.span
          key={text}
          className="absolute inset-0 flex items-center justify-center leading-none"
          initial={{ y: '45%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-45%', opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

const DoomsdayCountdown = ({ targetDate }: DoomsdayCountdownProps) => {
  const { months, days, hours, minutes, seconds, done } = useDoomsdayCountdown(targetDate)

  const [soundOn, setSoundOn] = useState(false)
  const rigRef = useRef<AudioRig | null>(null)
  const closeTimerRef = useRef<number | null>(null)

  const stopAmbient = useCallback((immediate = false) => {
    const rig = rigRef.current
    if (!rig) return
    rigRef.current = null

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }

    const close = () => {
      void rig.ctx.close().catch(() => undefined)
    }

    try {
      rig.master.gain.cancelScheduledValues(rig.ctx.currentTime)
      rig.master.gain.setTargetAtTime(0, rig.ctx.currentTime, 0.12)
    } catch {
      close()
      return
    }

    if (immediate) close()
    else closeTimerRef.current = window.setTimeout(close, 500)
  }, [])

  // Never leave an AudioContext running after leaving the page
  useEffect(() => () => stopAmbient(true), [stopAmbient])

  // One tick per displayed second — driven by the countdown itself, never a separate clock
  useEffect(() => {
    if (!soundOn || done) return
    const rig = rigRef.current
    if (!rig) return
    playTick(rig)
  }, [seconds, soundOn, done])

  const toggleSound = () => {
    if (soundOn) {
      stopAmbient()
      setSoundOn(false)
      return
    }
    const rig = createAudioRig()
    if (!rig) return
    rigRef.current = rig
    setSoundOn(true)
  }

  const target = new Date(targetDate)
  const targetLabel = Number.isNaN(target.getTime())
    ? null
    : target.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })

  const units = [
    { label: 'Months', value: months },
    { label: 'Days', value: days },
    { label: 'Hours', value: hours },
    { label: 'Minutes', value: minutes },
    { label: 'Seconds', value: seconds },
  ]

  return (
    <section
      className="relative isolate flex min-h-[100svh] w-full flex-col items-center justify-end overflow-hidden px-4 pb-16 pt-28 selection:bg-white/85 selection:text-[#04160e] md:pb-[13svh] md:pt-32"
      aria-labelledby="doomsday-title"
    >
      <DoomsdayBackdrop />

      {/* Ambient sound toggle — muted by default */}
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={soundOn}
        aria-label={soundOn ? 'Mute clock ticking sound' : 'Enable clock ticking sound'}
        className={`fixed right-4 top-20 z-40 flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border backdrop-blur transition-colors md:right-6 md:top-24 ${
          soundOn
            ? 'border-white/60 bg-[#0B3D25]/70 text-white'
            : 'border-white/30 bg-[#020806]/60 text-white/80 hover:border-white/60 hover:text-white'
        }`}
      >
        {soundOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex w-full max-w-6xl flex-col items-center text-center"
      >
        <p className="inline-flex items-center rounded-full border border-white/25 bg-[#071B12]/70 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-white backdrop-blur-sm [text-shadow:0_1px_12px_rgba(0,0,0,0.65)] sm:px-5 sm:text-sm sm:tracking-[0.26em] md:text-base">
          ICCT'27 · Inter Church Cricket Tournament
        </p>

        <AnimatePresence mode="wait">
          <motion.h1
            key={done ? 'done' : 'coming'}
            id="doomsday-title"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 text-[clamp(1.5rem,4.6vw,3.75rem)] font-extrabold uppercase leading-none tracking-[0.1em] text-white sm:tracking-[0.16em]"
            style={{ textShadow: '0 4px 40px rgba(0,0,0,0.7)' }}
          >
            {done ? 'Registration is open' : 'Registration is opening soon'}
          </motion.h1>
        </AnimatePresence>

        <div
          role="timer"
          aria-live="off"
          className="mt-7 flex w-full items-start justify-center gap-x-1 font-extrabold tabular-nums text-white sm:mt-9 sm:gap-x-3 md:gap-x-5 lg:gap-x-7"
          style={{
            fontSize: 'clamp(1.65rem, 8.6vw, 7.25rem)',
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: '-0.01em',
            textShadow: '0 6px 45px rgba(0,0,0,0.75)',
          }}
        >
          {units.map((unit, index) => (
            <div key={unit.label} className="contents">
              {index > 0 && (
                <span aria-hidden="true" className="doomsday-colon select-none leading-none">
                  :
                </span>
              )}
              <div className="flex min-w-0 flex-col items-center">
                <CountdownValue value={unit.value} />
                <span className="mt-2 text-[8px] font-bold uppercase leading-none tracking-[0.14em] text-white/75 sm:mt-3 sm:text-[10px] sm:tracking-[0.26em] md:mt-4 md:text-xs md:tracking-[0.34em]">
                  {unit.label}
                </span>
              </div>
            </div>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.45 }}
          className="mt-9 max-w-md text-[10px] font-semibold uppercase tracking-[0.22em] text-white sm:mt-11 sm:text-xs sm:tracking-[0.3em]"
        >
          {done
            ? 'The countdown has ended — registration is now open'
            : targetLabel
              ? `Registration opens · ${targetLabel}`
              : 'Registration deadline to be announced'}
        </motion.p>
      </motion.div>
    </section>
  )
}

export default DoomsdayCountdown
