import { motion } from 'framer-motion'
import { ShieldCheck } from 'lucide-react'
import SEO from '../components/SEO'
import { PageHero } from '../components/ui'
import {
  FINAL_SQUAD_ADVICE,
  FINAL_SQUAD_EXAMPLE,
  FINAL_SQUAD_POLICY,
  REMAINING_RULES_NOTE,
  TOURNAMENT_GUIDELINES,
} from '../data/registrationRules'

const Rules = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <SEO title="Tournament Rules" description="ICCT’27 tournament and squad registration rules." />
    <PageHero
      eyebrow="ICCT’27 · Season 4"
      title="Tournament Rules"
      description="Please review these tournament and squad registration rules before registering your team."
    />

    <section className="bg-surface px-4 py-10 text-ink md:py-14">
      <div className="page-container max-w-4xl">
        <article className="rounded-xl border border-surface-line bg-white p-5 font-body sm:p-7" aria-labelledby="registration-rules-heading">
          <h2 id="registration-rules-heading" className="flex items-center gap-2 text-lg font-semibold text-ink">
            <ShieldCheck className="h-5 w-5 text-pitch" /> Tournament &amp; Squad Registration Rules
          </h2>

          <section className="mt-6" aria-labelledby="guidelines-heading">
            <h3 id="guidelines-heading" className="mb-3 text-sm font-semibold text-ink">Tournament Guidelines</h3>
            <ol className="list-inside list-decimal space-y-2.5 text-sm leading-relaxed text-ink/80">
              {TOURNAMENT_GUIDELINES.map(({ term, text }, index) => (
                <li key={term} value={index + 1}>
                  <strong className="text-ink">{term}:</strong> {text}
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-6 border-t border-surface-line pt-5" aria-labelledby="remaining-rules-heading">
            <h3 id="remaining-rules-heading" className="text-sm font-semibold text-ink">Remaining Rules &amp; Guidelines</h3>
            <p className="mt-1 text-sm leading-relaxed text-ink/80">{REMAINING_RULES_NOTE}</p>
          </section>

          <section className="mt-5 border-t border-surface-line pt-5" aria-labelledby="final-squad-heading">
            <h3 id="final-squad-heading" className="text-sm font-semibold text-ink">Important Notice: Final Squad Policy</h3>
            <p className="mt-1 text-sm font-medium leading-relaxed text-ink">{FINAL_SQUAD_POLICY}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink/80"><strong className="text-ink">Example:</strong> {FINAL_SQUAD_EXAMPLE}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink/80">{FINAL_SQUAD_ADVICE}</p>
          </section>
        </article>
      </div>
    </section>
  </motion.div>
)

export default Rules
