import { useMemo } from 'react'
import { Trophy } from 'lucide-react'
import { KNOCKOUT_ROUNDS, type BracketMatch, type BracketRound } from '../data/rules'
import { type Match, formatScore, hasScore, mapBracket } from '../utils/fixtures'
import { cn } from '../lib/utils'

/**
 * The 16-team knockout draw (M1 → M15).
 * Without data it shows the draw template (Team 1 vs Team 2, Winner M1 …).
 * Given live matches from the schedule API, each slot fills in by round and
 * match order, so the bracket tracks the tournament as it is played.
 */

type Tone = 'dark' | 'light'

interface Props {
  tone?: Tone
  matches?: Match[] | null
  className?: string
  /** Breakpoint from which the full tree is drawn (below it: round-by-round list) */
  treeFrom?: 'lg' | 'xl'
}

const TREE_BP = {
  lg: { tree: 'hidden lg:block', list: 'lg:hidden' },
  xl: { tree: 'hidden xl:block', list: 'xl:hidden' },
}

const styles = (tone: Tone) =>
  tone === 'dark'
    ? {
        card: 'border-white/10 bg-ink-800 text-white',
        final: 'border-gold/70 bg-ink-700 text-white',
        label: 'text-muted',
        placeholder: 'text-white/55',
        divider: 'border-white/10',
        line: 'bg-white/20',
        head: 'text-white',
        sub: 'text-muted',
      }
    : {
        card: 'border-surface-line bg-white text-ink',
        final: 'border-gold bg-gold/10 text-ink',
        label: 'text-muted-dark',
        placeholder: 'text-ink/55',
        divider: 'border-surface-line',
        line: 'bg-ink/20',
        head: 'text-ink',
        sub: 'text-muted-dark',
      }

/* ------------------------------------------------------------------ */
/* One match box                                                       */
/* ------------------------------------------------------------------ */

const Side = ({
  name,
  score,
  state,
  tone,
}: {
  name: string
  score?: string
  state: 'placeholder' | 'team' | 'winner' | 'loser'
  tone: Tone
}) => {
  const s = styles(tone)
  return (
    <div className="flex min-w-0 items-center justify-between gap-2">
      <span
        className={cn(
          'min-w-0 truncate text-[13px] leading-5',
          state === 'placeholder' && s.placeholder,
          state === 'team' && 'font-semibold',
          state === 'winner' && cn('font-bold', tone === 'dark' ? 'text-gold' : 'text-ink'),
          state === 'loser' && cn('font-semibold opacity-50', tone === 'dark' ? '' : 'line-through decoration-ink/30')
        )}
        title={name}
      >
        {name}
      </span>
      {score && <span className="shrink-0 font-display text-base leading-5 tabular-nums">{score}</span>}
    </div>
  )
}

const MatchBox = ({ slot, match, tone }: { slot: BracketMatch; match?: Match; tone: Tone }) => {
  const s = styles(tone)
  const isFinal = slot.no === 15
  const winner = match?.result?.winner
  const sideState = (name: string) =>
    !match ? 'placeholder' : !winner ? 'team' : winner === name ? 'winner' : 'loser'

  const home = match?.team1 || slot.home
  const away = match?.team2 || slot.away

  return (
    <div
      className={cn(
        'relative w-full rounded-xl border px-3 py-2 shadow-sm',
        isFinal ? s.final : s.card,
        isFinal && 'ring-2 ring-gold/25'
      )}
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className={cn('text-[11px] font-bold uppercase tracking-wider', isFinal ? (tone === 'dark' ? 'text-gold' : 'text-ink') : s.label)}>
          M{slot.no}
          {slot.tag && <span className="font-semibold"> · {slot.tag}</span>}
        </span>
        {match?.status === 'live' ? (
          <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-flame-light">
            <span className="h-1.5 w-1.5 rounded-full bg-flame-light animate-live-dot" /> Live
          </span>
        ) : isFinal ? (
          <Trophy className="h-3.5 w-3.5 text-gold" aria-hidden />
        ) : null}
      </div>
      <div className={cn('space-y-0.5', match && 'pt-0.5')}>
        <Side
          name={home}
          tone={tone}
          state={sideState(home)}
          score={match && hasScore(match.team1_first_innings_runs) ? formatScore(match.team1_first_innings_runs, match.team1_first_innings_wickets) : undefined}
        />
        {!match && <p className={cn('text-[10px] font-bold uppercase tracking-[0.2em]', tone === 'dark' ? 'text-flame-light' : 'text-flame')}>vs</p>}
        <Side
          name={away}
          tone={tone}
          state={sideState(away)}
          score={match && hasScore(match.team2_first_innings_runs) ? formatScore(match.team2_first_innings_runs, match.team2_first_innings_wickets) : undefined}
        />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Round header                                                        */
/* ------------------------------------------------------------------ */

const RoundHead = ({ round, tone }: { round: BracketRound; tone: Tone }) => {
  const s = styles(tone)
  return (
    <div className="flex items-baseline justify-between gap-2">
      <h3 className={cn('font-display text-xl leading-none tracking-wide', s.head)}>{round.title}</h3>
      <span
        className={cn(
          'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
          round.overs.startsWith('10') ? 'bg-gold text-ink-900' : tone === 'dark' ? 'bg-white/10 text-muted' : 'bg-surface text-muted-dark'
        )}
      >
        {round.overs}
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Bracket                                                             */
/* ------------------------------------------------------------------ */

const GAP = 40 // px between columns; connectors live in this gutter

const KnockoutBracket = ({ tone = 'dark', matches, className, treeFrom = 'lg' }: Props) => {
  const filled = useMemo(() => mapBracket(matches), [matches])
  const s = styles(tone)
  const last = KNOCKOUT_ROUNDS.length - 1

  return (
    <div className={className}>
      {/* Desktop: full bracket tree */}
      <div className={TREE_BP[treeFrom].tree}>
        <div className="grid grid-cols-4" style={{ columnGap: GAP }}>
          {KNOCKOUT_ROUNDS.map((round) => (
            <div key={round.id} className={cn('border-b pb-2', s.divider)}>
              <RoundHead round={round} tone={tone} />
            </div>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-4" style={{ columnGap: GAP }}>
          {KNOCKOUT_ROUNDS.map((round, ri) => {
            // Group matches into feeding pairs (M1+M2 → M9, …)
            const pairs: BracketMatch[][] = []
            for (let i = 0; i < round.matches.length; i += 2) pairs.push(round.matches.slice(i, i + 2))
            const connect = ri < last
            return (
              <div key={round.id} className="flex flex-col">
                {pairs.map((pair, pi) => (
                  <div key={pi} className="relative flex flex-1 flex-col">
                    {pair.map((slot) => (
                      <div key={slot.no} className="relative flex flex-1 items-center py-1.5">
                        <MatchBox slot={slot} match={filled.get(slot.no)} tone={tone} />
                        {connect && (
                          <span className={cn('absolute left-full top-1/2 h-px', s.line)} style={{ width: GAP / 2 }} aria-hidden />
                        )}
                      </div>
                    ))}
                    {connect && pair.length === 2 && (
                      <>
                        <span
                          className={cn('absolute bottom-1/4 top-1/4 w-px', s.line)}
                          style={{ left: `calc(100% + ${GAP / 2}px)` }}
                          aria-hidden
                        />
                        <span
                          className={cn('absolute top-1/2 h-px', s.line)}
                          style={{ left: `calc(100% + ${GAP / 2}px)`, width: GAP / 2 }}
                          aria-hidden
                        />
                      </>
                    )}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </div>

      {/* Mobile / tablet: round by round */}
      <div className={cn('space-y-8', TREE_BP[treeFrom].list)}>
        {KNOCKOUT_ROUNDS.map((round) => (
          <section key={round.id}>
            <div className={cn('mb-3 border-b pb-2', s.divider)}>
              <RoundHead round={round} tone={tone} />
            </div>
            <div className={cn('grid gap-3', round.matches.length > 1 && 'sm:grid-cols-2')}>
              {round.matches.map((slot) => (
                <MatchBox key={slot.no} slot={slot} match={filled.get(slot.no)} tone={tone} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

export default KnockoutBracket
