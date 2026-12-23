import { useEffect, useMemo, useRef, useState } from 'react'
import { Trophy } from 'lucide-react'
import { KNOCKOUT_ROUNDS, type BracketMatch } from '../data/rules'
import { mapBracket, formatScore, type Match } from '../utils/fixtures'
import './TournamentBracket.css'

interface Props {
  tone?: 'dark' | 'light'
  matches?: (BracketMatch | Match)[] | null
  className?: string
}

const CARD_HEIGHT = 72
const ROW_HEIGHT = 86
const HEIGHT = ROW_HEIGHT * 8
const CARD_WIDTH = 148
const GAP = 38
const WIDTH = CARD_WIDTH * 5 + GAP * 4

/** A match sits at the midpoint of the first-round matches feeding it. */
function position(round: number, index: number) {
  return ROW_HEIGHT * (index + 0.5) * 2 ** round
}

export function TournamentBracket({ tone = 'dark', matches, className = '' }: Props) {
  const [fit, setFit] = useState(false)
  const viewport = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const element = viewport.current
    if (!element) return
    const observer = new ResizeObserver(() => setScale(Math.min(1, element.clientWidth / WIDTH)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const draw = useMemo(() => {
    const scheduled = (matches ?? []).filter((m): m is Match => 'match_number' in m)
    const supplied = new Map<number, BracketMatch>((matches ?? [])
      .filter((m): m is BracketMatch => 'no' in m).map(m => [m.no, m]))
    mapBracket(scheduled).forEach((m, no) => supplied.set(no, { no, home: m.team1, away: m.team2 }))
    return KNOCKOUT_ROUNDS.map(round => ({
      ...round,
      matches: round.matches.map(match => supplied.get(match.no) ?? match),
    }))
  }, [matches])
  const scheduled = mapBracket((matches ?? []).filter((m): m is Match => 'match_number' in m))
  const champion = scheduled.get(15)?.result?.winner ?? 'Winner M15'

  return (
    <section className={`tournament-bracket bracket-${tone} ${className}`} aria-label="Tournament knockout bracket">
      <div className="bracket-toolbar">
        <span className="bracket-hint">{fit ? 'Full bracket view' : 'Swipe to explore bracket'}</span>
        <button type="button" onClick={() => setFit(!fit)} aria-pressed={fit}>
          {fit ? 'Readable view' : 'Fit to screen'}
        </button>
      </div>
      <div ref={viewport} className={`bracket-scroll ${fit ? 'is-fit' : ''}`} tabIndex={fit ? undefined : 0} aria-label="Bracket viewing area">
        <div className="bracket-canvas" style={{ width: WIDTH * (fit ? scale : 1), height: (HEIGHT + 38) * (fit ? scale : 1) }}>
          <div className="bracket-inner" style={{ width: WIDTH, height: HEIGHT + 38, transform: fit ? `scale(${scale})` : undefined }}>
            <div className="bracket-headings">
              {[...draw.map(r => r.title), 'Champion'].map((title, index) => (
                <div key={title} className={index >= 3 ? 'bracket-gold' : ''}>{title}</div>
              ))}
            </div>
            <div className="bracket-tree" style={{ height: HEIGHT, gridTemplateColumns: `repeat(5, ${CARD_WIDTH}px)`, columnGap: GAP, gridTemplateRows: `repeat(16, ${ROW_HEIGHT / 2}px)` }}>
              <svg className="bracket-lines" width={WIDTH} height={HEIGHT} aria-hidden="true">
                {draw.map((round, r) => round.matches.map((match, i) => {
                  const x = r * (CARD_WIDTH + GAP) + CARD_WIDTH
                  const y = position(r, i)
                  if (r === 3) return <path key={match.no} className="bracket-gold-line" d={`M ${x} ${y} H ${x + GAP}`} />
                  const target = position(r + 1, Math.floor(i / 2))
                  return <path key={match.no} d={`M ${x} ${y} H ${x + GAP / 2} V ${target} H ${x + GAP}`} />
                }))}
              </svg>
              {draw.map((round, r) => round.matches.map((match, i) => (
                <article key={match.no} className={`bracket-card ${r === 3 ? 'bracket-final' : ''}`}
                  style={{ gridColumn: r + 1, gridRow: `${i * 2 ** (r + 1) + 1} / span ${2 ** (r + 1)}`, height: CARD_HEIGHT }}>
                  <div className="bracket-id">M{match.no}{match.tag ? ` · ${match.tag}` : ''}</div>
                  {[match.home, match.away].map((team, side) => {
                    const result = scheduled.get(match.no)
                    const winner = result?.result?.winner
                    const score = side === 0 ? result?.team1_first_innings_runs : result?.team2_first_innings_runs
                    const wickets = side === 0 ? result?.team1_first_innings_wickets : result?.team2_first_innings_wickets
                    return <div key={side} className={`bracket-team ${winner ? winner === team ? 'is-winner' : 'is-eliminated' : ''}`} title={team}>
                      <span>{team}</span><small>{score != null ? formatScore(score, wickets) : ''}</small>
                    </div>
                  })}
                </article>
              )))}
              <div className="bracket-champion" style={{ gridColumn: 5, gridRow: '1 / span 16' }}>
                <Trophy size={28} aria-hidden="true" />
                <strong>Champion</strong>
                <span>{champion}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="bracket-overs">Round of 16 &amp; quarter-finals · 8 overs &nbsp; | &nbsp; Semi-finals &amp; final · 10 overs if time allows, otherwise 8</p>
    </section>
  )
}

export default TournamentBracket
