/**
 * ICCT'27 rulebook — the single source for the Rules page, the "Key rules"
 * panel on Registration, the Fixtures bracket and both PDF exports.
 * Edit here and every surface follows.
 */

import { TOURNAMENT } from './home'

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

/** A rule is plain text, or a bold lead term followed by its explanation. */
export type RuleEntry = string | { term: string; text: string }

export interface RuleSection {
  id: string
  title: string
  /** Optional lead sentence shown above the numbered rules */
  intro?: string
  rules: RuleEntry[]
}

export interface GlanceFact {
  label: string
  value: string
}

export interface MatchRuleRow {
  rule: string
  short: string
  long: string
}

export interface BracketMatch {
  /** Global match number: M1 … M15 */
  no: number
  /** Round tag shown next to the number, e.g. QF1, SF2, Final */
  tag?: string
  home: string
  away: string
}

export interface BracketRound {
  id: string
  /** Matches the round_number used in Admin → Schedule */
  roundNumber: number
  title: string
  overs: string
  matches: BracketMatch[]
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export const ruleText = (r: RuleEntry) => (typeof r === 'string' ? r : `${r.term}: ${r.text}`)

/* ------------------------------------------------------------------ */
/* Tournament at a glance                                              */
/* ------------------------------------------------------------------ */

export const TOURNAMENT_SUMMARY =
  '16 teams play a straight knockout: 15 matches over 4 rounds decide the champion. Round of 16 and quarter-final matches are 8 overs per side; the semi-finals and final are 10 overs per side if time allows.'

/** Headline numbers */
export const GLANCE_STATS: GlanceFact[] = [
  { label: 'Teams', value: '16' },
  { label: 'Matches', value: '15' },
  { label: 'Rounds', value: '4' },
  { label: 'Players a side', value: '11' },
]

/** Detail rows */
export const AT_A_GLANCE: GlanceFact[] = [
  { label: 'Format', value: 'Single-elimination knockout (lose once and you are out)' },
  { label: 'Total matches', value: '15 (8 + 4 + 2 + 1)' },
  { label: 'Ball', value: 'Red tennis ball, supplied by the organisers' },
  { label: 'Overs: Round of 16 & quarter-finals', value: '8 overs per side' },
  { label: 'Overs: semi-finals & final', value: '10 overs per side if time allows, otherwise 8' },
  { label: 'Players on field', value: '11 per side' },
  { label: 'Approx. match time', value: '8 overs: 50–55 min · 10 overs: 60–70 min' },
]

export const OVERS_DECISION_NOTE =
  'The decision on 10 overs for the semi-finals and final is taken by the organising committee before the first semi-final toss and applies equally to both semi-finals.'

/* ------------------------------------------------------------------ */
/* Match conditions: 8-over vs 10-over                                 */
/* ------------------------------------------------------------------ */

export const MATCH_RULES_COLUMNS = {
  short: { title: '8-over match', sub: 'Round of 16 & quarter-finals' },
  long: { title: '10-over match', sub: 'Semi-finals & final' },
}

export const MATCH_RULES_TABLE: MatchRuleRow[] = [
  { rule: 'Max overs per bowler', short: '2', long: '2' },
  { rule: 'Powerplay (only 2 fielders outside the circle)', short: 'Over 1', long: 'Overs 1–2' },
  { rule: 'After powerplay (max fielders outside the circle)', short: '5', long: '5' },
  { rule: 'Time allowed per innings', short: '20 minutes', long: '25 minutes' },
  { rule: 'Innings break', short: '3 minutes', long: '3 minutes' },
]

/* ------------------------------------------------------------------ */
/* Rule sections                                                       */
/* ------------------------------------------------------------------ */

export const RULE_SECTIONS: RuleSection[] = [
  {
    id: 'registration',
    title: 'Registration',
    rules: [
      'A church can have only one team.',
      'All details entered in the registration form must be accurate and match official records.',
      `The registration form needs at least ${TOURNAMENT.minPlayers} players, including the captain and vice-captain.`,
      'A registration is confirmed only after the organisers verify the entry-fee payment. The captain then receives the Team ID by email.',
    ],
  },
  {
    id: 'teams',
    title: 'Teams & players',
    rules: [
      'Each team registers a squad of maximum 17 players (11 playing + 6 substitutes) before the tournament starts. No changes are allowed after registration.',
      'A player can play for only one team. A player found playing for two teams gets both teams disqualified.',
      "Substitutes may field but may not bat or bowl, except a player replacing an injured player with the umpire's approval before the match starts.",
      'Teams must report at the ground 1 hour before their match time.',
      'A team not ready 5 minutes after the scheduled time forfeits the match (walkover to the opponent).',
    ],
  },
  {
    id: 'match',
    title: 'Match rules',
    rules: [
      'The toss takes place 30 minutes before the start (during the 2nd innings of the previous match).',
      "Only the organisers' red tennis ball is used. A new ball is given for each innings; a lost or damaged ball is replaced by the umpire with a ball of similar condition.",
      'Bowling must be with a straight arm. Throwing (chucking) is called a no-ball by the umpire; a bowler warned twice is removed from the attack.',
      'Underarm bowling is not allowed.',
      'The batting team must use cricket bats only (no plastic or fibre bats). Players may wear pads, gloves and helmets.',
      "Over-rate penalty: as per the umpire's decision.",
    ],
  },
  {
    id: 'extras',
    title: 'Extras & dismissals',
    rules: [
      { term: 'Wide', text: '1 run + ball re-bowled. Any ball passing outside the wide line or above head height is a wide.' },
      {
        term: 'No-ball',
        text: '1 run + ball re-bowled. Front-foot overstep, waist-high full toss, more than one bouncer per over, or throwing.',
      },
      { term: 'Free hit', text: 'Every front-foot no-ball is followed by a free hit. On a free hit the batter can be out only by run-out.' },
      { term: 'Leg-byes and byes', text: 'Allowed and counted as extras.' },
      { term: 'LBW', text: 'Not given (no LBW in this tournament).' },
      { term: 'Dismissals allowed', text: 'Bowled, caught, run-out, stumped, hit-wicket, obstructing the field.' },
      {
        term: 'Last man',
        text: 'Not allowed to bat alone; the innings ends when 10 wickets fall (or the agreed number if playing with fewer than 11).',
      },
      { term: 'Retired hurt', text: 'A batter may retire hurt and return only at the fall of the next wicket.' },
    ],
  },
  {
    id: 'results',
    title: 'Ties, rain & results',
    intro: 'Every knockout match must produce a winner on the day.',
    rules: [
      {
        term: 'Tie',
        text: 'Decided by a Super Over (1 over per side, 3 batters and 1 bowler each). The team batting second in the match bats first in the Super Over.',
      },
      {
        term: 'Super Over tied',
        text: 'The team with more boundaries (4s + 6s) in the match plus Super Over wins. If still level, the team that lost fewer wickets in the main match wins.',
      },
      {
        term: 'Reduced match (rain, bad light, delay)',
        text: 'The umpires and organisers may cut overs equally for both sides. A minimum of 3 overs per side is needed for a result.',
      },
      {
        term: 'Interrupted chase',
        text: 'If the team batting second cannot finish its overs, the result goes to the team ahead on runs at the same number of overs (par score of the first innings at that over).',
      },
      {
        term: 'No play possible',
        text: 'If less than 3 overs per side can be played, the match is decided by a bowl-out (5 bowlers each, one ball at an unguarded stump); if a bowl-out is not possible, by a coin toss.',
      },
    ],
  },
  {
    id: 'conduct',
    title: 'Umpires, conduct & disputes',
    rules: [
      "Each match has 2 umpires appointed by the organisers. The umpires' decision is final; no appeals against on-field decisions.",
      'Only the captain may speak to the umpires about a decision, politely and at the end of the over.',
      'Abuse, sledging, fighting or arguing with umpires: first offence = warning; second = player sent off for the rest of the match; serious misconduct = team disqualified.',
      'Alcohol, smoking and gambling are not allowed on or near the ground.',
      'Damaging the ball deliberately (scratching, cutting) = 5 penalty runs to the batting team.',
      'Any dispute not covered here is settled by the organising committee; its decision is final.',
    ],
  },
]

/* ------------------------------------------------------------------ */
/* Fixtures: the knockout draw                                         */
/* ------------------------------------------------------------------ */

export const FIXTURES_NOTE =
  'Teams are numbered 1 to 16 by drawing lots in front of all captains. The schedule fits one ground over two days; with two grounds, all of it fits in one day. Times are suggested and can be adjusted.'

const winnerOf = (n: number) => `Winner M${n}`

export const KNOCKOUT_ROUNDS: BracketRound[] = [
  {
    id: 'r16',
    roundNumber: 1,
    title: 'Round of 16',
    overs: '8 overs',
    matches: Array.from({ length: 8 }, (_, i) => ({ no: i + 1, home: `Team ${i * 2 + 1}`, away: `Team ${i * 2 + 2}` })),
  },
  {
    id: 'qf',
    roundNumber: 2,
    title: 'Quarter-finals',
    overs: '8 overs',
    matches: Array.from({ length: 4 }, (_, i) => ({
      no: 9 + i,
      tag: `QF${i + 1}`,
      home: winnerOf(i * 2 + 1),
      away: winnerOf(i * 2 + 2),
    })),
  },
  {
    id: 'sf',
    roundNumber: 3,
    title: 'Semi-finals',
    overs: '10 overs',
    matches: [
      { no: 13, tag: 'SF1', home: winnerOf(9), away: winnerOf(10) },
      { no: 14, tag: 'SF2', home: winnerOf(11), away: winnerOf(12) },
    ],
  },
  {
    id: 'final',
    roundNumber: 4,
    title: 'Final',
    overs: '10 overs',
    matches: [{ no: 15, tag: 'Final', home: winnerOf(13), away: winnerOf(14) }],
  },
]

export const BRACKET_CAPTION = '16 teams, 4 rounds, 15 matches to one champion'
export const BRACKET_SUBCAPTION = 'Semi-finals and final: 10 overs per side if time allows, otherwise 8'

/* ------------------------------------------------------------------ */
/* Awards                                                              */
/* ------------------------------------------------------------------ */

export const AWARDS: { id: string; title: string; detail?: string }[] = [
  { id: 'winner', title: 'Winner trophy' },
  { id: 'runner-up', title: 'Runner-up trophy' },
  { id: 'mom', title: 'Man of the Match', detail: 'Every match' },
  { id: 'mos', title: 'Man of the Series' },
  { id: 'batter', title: 'Best Batter' },
  { id: 'bowler', title: 'Best Bowler' },
]

/* ------------------------------------------------------------------ */
/* Closing note + short list                                           */
/* ------------------------------------------------------------------ */

/** Closing note — shown at the end of the Rules page and the PDF rulebook */
export const IMPORTANT_NOTE =
  'All participants are expected to read and understand these rules. The tournament committee may modify rules if necessary for fair play. Any disputes are resolved by the organising committee, whose decision is final and binding. Failure to comply with these rules may lead to disqualification without refund.'

/** Short list shown on the Registration page */
export const KEY_RULES: string[] = [
  'One team per church. Registration is confirmed only after the entry fee is verified.',
  `Register ${TOURNAMENT.minPlayers}–17 players (11 playing + up to 6 substitutes). No squad changes after registration.`,
  '16-team straight knockout: lose once and you are out.',
  'Round of 16 and quarter-finals: 8 overs per side. Semi-finals and final: 10 overs if time allows.',
  'Maximum 2 overs per bowler. No LBW. Red tennis ball supplied by the organisers.',
  'Report 1 hour before your match. Not ready 5 minutes after the scheduled time = walkover.',
  "Ties are decided by a Super Over. The umpires' decision is final.",
]
