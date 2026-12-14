import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Award,
  CircleDot,
  ClipboardList,
  CloudRain,
  Crown,
  Flag,
  Gavel,
  Info,
  LayoutGrid,
  Lock,
  Medal,
  Network,
  ShieldCheck,
  Star,
  Target,
  Trophy,
  Users,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import SEO from '../components/SEO'
import { PageHero } from '../components/ui'
import RulebookButton from '../components/RulebookButton'
import KnockoutBracket from '../components/KnockoutBracket'
import {
  AT_A_GLANCE,
  AWARDS,
  BRACKET_CAPTION,
  BRACKET_SUBCAPTION,
  FIXTURES_NOTE,
  GLANCE_STATS,
  IMPORTANT_NOTE,
  MATCH_RULES_COLUMNS,
  MATCH_RULES_TABLE,
  OVERS_DECISION_NOTE,
  RULE_SECTIONS,
  TOURNAMENT_SUMMARY,
  type RuleEntry,
} from '../data/rules'
import { cn } from '../lib/utils'

// Set to true to close/lock rules page, false to publish it
const RULES_CLOSED = true

const sectionIcons: Record<string, LucideIcon> = {
  registration: ClipboardList,
  teams: Users,
  match: CircleDot,
  extras: Flag,
  results: CloudRain,
  conduct: Gavel,
}

const awardIcons: Record<string, LucideIcon> = {
  winner: Trophy,
  'runner-up': Medal,
  mom: Star,
  mos: Crown,
  batter: Zap,
  bowler: Target,
}

const NAV: { id: string; title: string; icon: LucideIcon }[] = [
  { id: 'glance', title: 'At a glance', icon: LayoutGrid },
  ...RULE_SECTIONS.map((s) => ({ id: s.id, title: s.title, icon: sectionIcons[s.id] ?? Info })),
  { id: 'fixtures', title: 'Fixtures', icon: Network },
  { id: 'awards', title: 'Awards', icon: Award },
]

/** Highlights the section currently in view */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-25% 0px -65% 0px' }
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [ids])
  return active
}

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

const SectionCard = ({
  id,
  icon: Icon,
  eyebrow,
  title,
  children,
  delay = 0,
}: {
  id: string
  icon: LucideIcon
  eyebrow?: string
  title: string
  children: ReactNode
  delay?: number
}) => (
  <motion.section
    id={id}
    initial={{ opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-40px' }}
    transition={{ duration: 0.35, delay }}
    className="card-light scroll-mt-28 p-6 md:p-8"
    aria-labelledby={`${id}-title`}
  >
    <div className="mb-6 flex items-center gap-4">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ink text-gold">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        {eyebrow && <p className="text-eyebrow uppercase text-flame">{eyebrow}</p>}
        <h2 id={`${id}-title`} className="text-3xl leading-tight text-ink md:text-4xl">
          {title}
        </h2>
      </div>
    </div>
    {children}
  </motion.section>
)

const RuleList = ({ rules, sectionNo }: { rules: RuleEntry[]; sectionNo: number }) => (
  <ol className="space-y-4">
    {rules.map((rule, i) => {
      const key = typeof rule === 'string' ? rule : rule.term
      return (
        <li key={key} className="flex gap-4">
          <span className="flex h-8 min-w-[2.75rem] shrink-0 items-center justify-center rounded-lg bg-gold/20 px-2 font-display text-lg tabular-nums text-ink">
            {sectionNo}.{i + 1}
          </span>
          <p className="pt-1 leading-relaxed text-ink/85">
            {typeof rule === 'string' ? (
              rule
            ) : (
              <>
                <strong className="font-bold text-ink">{rule.term}:</strong> {rule.text}
              </>
            )}
          </p>
        </li>
      )
    })}
  </ol>
)

const Callout = ({ children, tone = 'gold' }: { children: ReactNode; tone?: 'gold' | 'pitch' }) => (
  <div
    className={cn(
      'flex items-start gap-3 rounded-xl border-l-4 p-4 text-sm leading-relaxed text-ink/85',
      tone === 'gold' ? 'border-gold bg-gold/10' : 'border-pitch bg-pitch/10'
    )}
  >
    {tone === 'gold' ? <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink" /> : <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-pitch" />}
    <p>{children}</p>
  </div>
)

const MatchRulesTable = () => (
  <div className="mb-8 overflow-x-auto rounded-xl border border-surface-line">
    <table className="w-full min-w-[34rem] text-left text-sm">
      <caption className="sr-only">Match conditions for 8-over and 10-over matches</caption>
      <thead>
        <tr className="bg-ink text-white">
          <th scope="col" className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-muted">
            Rule
          </th>
          {[MATCH_RULES_COLUMNS.short, MATCH_RULES_COLUMNS.long].map((c, i) => (
            <th key={c.title} scope="col" className="px-4 py-3">
              <span className={cn('block font-display text-xl leading-none tracking-wide', i === 1 ? 'text-gold' : 'text-white')}>
                {c.title}
              </span>
              <span className="mt-1 block text-[11px] font-semibold text-muted">{c.sub}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {MATCH_RULES_TABLE.map((row, i) => (
          <tr key={row.rule} className={cn('border-t border-surface-line', i % 2 === 1 && 'bg-surface')}>
            <th scope="row" className="px-4 py-3 font-medium text-ink/80">
              {row.rule}
            </th>
            <td className="px-4 py-3 font-bold tabular-nums text-ink">{row.short}</td>
            <td className="px-4 py-3 font-bold tabular-nums text-ink">{row.long}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const NAV_IDS = NAV.map((n) => n.id)

const Rules = () => {
  const active = useActiveSection(NAV_IDS)

  if (RULES_CLOSED) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <SEO title="Rules & Regulations" description="The ICCT'27 rules and regulations will be published here shortly." />
        <PageHero eyebrow="Rules & regulations" title="Opening soon" />
        <section className="bg-surface py-16 text-ink">
          <div className="page-container max-w-2xl">
            <div className="card-light flex flex-col items-center p-10 text-center">
              <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-ink text-gold">
                <Lock className="h-8 w-8" />
                <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-gold animate-live-dot" aria-hidden />
              </span>
              <p className="mt-6 text-eyebrow uppercase text-flame">ICCT'27 · Season 4</p>
              <h2 className="mt-2 text-4xl text-ink">Rules coming soon</h2>
              <p className="mt-3 max-w-md text-muted-dark">
                The ICCT'27 rulebook is being finalised. The full rules, fixtures and awards will be published here shortly —
                we'll announce it on our social channels.
              </p>
            </div>
          </div>
        </section>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SEO
        title="Rules & Regulations"
        description="ICCT'27 rules and fixtures: a 16-team red tennis ball knockout. Overs, powerplays, extras, Super Over, rain rules and the full draw."
      />

      <PageHero
        eyebrow="Rules & regulations"
        title="Know the game. Play fair."
        description="16 teams, one straight knockout, 15 matches to a champion. Everything captains and players need before the first ball."
      >
        <RulebookButton />
      </PageHero>

      <section className="bg-surface py-14 text-ink md:py-20">
        <div className="page-container grid gap-10 lg:grid-cols-[220px,minmax(0,1fr)]">
          {/* Section nav (desktop) */}
          <aside className="hidden lg:block">
            <nav className="sticky top-28 space-y-1" aria-label="Rule sections">
              <p className="mb-3 text-eyebrow uppercase text-muted-dark">Sections</p>
              {NAV.map(({ id, title, icon: Icon }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={active === id ? 'location' : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                    active === id ? 'bg-ink text-white' : 'text-ink/70 hover:bg-white hover:text-ink'
                  )}
                >
                  <Icon className={cn('h-4 w-4 shrink-0', active === id && 'text-gold')} /> {title}
                </a>
              ))}
            </nav>
          </aside>

          <div className="min-w-0 space-y-6">
            {/* Section chips (mobile) */}
            <nav className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden" aria-label="Rule sections">
              {NAV.map(({ id, title }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="shrink-0 rounded-full border border-surface-line bg-white px-4 py-2 text-sm font-semibold text-ink/80 hover:border-ink/40"
                >
                  {title}
                </a>
              ))}
            </nav>

            {/* Important note */}
            <div className="rounded-2xl border-l-4 border-flame bg-white p-6 shadow-card md:p-8">
              <div className="mb-3 flex items-center gap-2">
                <Info className="h-5 w-5 text-flame" />
                <h2 className="text-2xl text-ink">Important note</h2>
              </div>
              <p className="leading-relaxed text-muted-dark">{IMPORTANT_NOTE}</p>
            </div>

            {/* At a glance */}
            <SectionCard id="glance" icon={LayoutGrid} eyebrow="Red tennis ball · knockout" title="Tournament at a glance">
              <p className="leading-relaxed text-ink/80">{TOURNAMENT_SUMMARY}</p>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {GLANCE_STATS.map((s) => (
                  <div key={s.label} className="rounded-xl bg-ink px-4 py-5 text-center">
                    <p className="font-display text-5xl leading-none text-gold">{s.value}</p>
                    <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{s.label}</p>
                  </div>
                ))}
              </div>

              <dl className="mt-6 divide-y divide-surface-line overflow-hidden rounded-xl border border-surface-line">
                {AT_A_GLANCE.map((f) => (
                  <div key={f.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,16rem),1fr] sm:gap-4">
                    <dt className="text-sm font-semibold text-muted-dark">{f.label}</dt>
                    <dd className="font-semibold text-ink">{f.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-5">
                <Callout>{OVERS_DECISION_NOTE}</Callout>
              </div>
            </SectionCard>

            {/* Rule sections */}
            {RULE_SECTIONS.map((section, si) => (
              <SectionCard
                key={section.id}
                id={section.id}
                icon={sectionIcons[section.id] ?? Info}
                eyebrow={`Section ${si + 1}`}
                title={section.title}
                delay={si * 0.03}
              >
                {section.id === 'match' && <MatchRulesTable />}
                {section.intro && (
                  <div className="mb-6">
                    <Callout tone="pitch">
                      <strong className="font-bold text-ink">{section.intro}</strong>
                    </Callout>
                  </div>
                )}
                <RuleList rules={section.rules} sectionNo={si + 1} />
              </SectionCard>
            ))}

            {/* Fixtures */}
            <SectionCard id="fixtures" icon={Network} eyebrow="Knockout draw · 16 teams, 15 matches" title="Fixtures">
              <p className="leading-relaxed text-ink/80">{FIXTURES_NOTE}</p>

              <div className="mt-6 rounded-xl border border-surface-line bg-surface p-4 md:p-6">
                <div className="mb-5">
                  <p className="font-bold text-ink">{BRACKET_CAPTION}</p>
                  <p className="text-sm text-muted-dark">{BRACKET_SUBCAPTION}</p>
                </div>
                <KnockoutBracket tone="light" treeFrom="xl" />
              </div>

              <Link
                to="/fixtures"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-ink hover:underline"
              >
                Live schedule & results <ArrowRight className="h-4 w-4" />
              </Link>
            </SectionCard>

            {/* Awards */}
            <SectionCard id="awards" icon={Award} eyebrow="Played for" title="Awards">
              <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {AWARDS.map((a, i) => {
                  const Icon = awardIcons[a.id] ?? Award
                  const champion = i === 0
                  return (
                    <li
                      key={a.id}
                      className={cn(
                        'flex items-center gap-4 rounded-xl border p-4',
                        champion ? 'border-ink bg-ink text-white' : 'border-surface-line bg-white text-ink'
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-11 w-11 shrink-0 items-center justify-center rounded-full',
                          champion ? 'bg-gold text-ink-900' : 'bg-gold/20 text-ink'
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-display text-2xl leading-none tracking-wide">{a.title}</p>
                        {a.detail && (
                          <p className={cn('mt-1 text-xs font-semibold uppercase tracking-wider', champion ? 'text-muted' : 'text-muted-dark')}>
                            {a.detail}
                          </p>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </SectionCard>

          </div>
        </div>
      </section>
    </motion.div>
  )
}

export default Rules
