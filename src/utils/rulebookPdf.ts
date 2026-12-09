/**
 * Generates the official rulebook PDF in the browser from the same data the
 * website uses (data/rules, TOURNAMENT, ORGANIZERS) — so the PDF can never
 * drift out of date. jsPDF is loaded on demand, only when someone downloads.
 */

import {
  AT_A_GLANCE,
  AWARDS,
  BRACKET_CAPTION,
  BRACKET_SUBCAPTION,
  FIXTURES_NOTE,
  IMPORTANT_NOTE,
  MATCH_RULES_COLUMNS,
  MATCH_RULES_TABLE,
  OVERS_DECISION_NOTE,
  RULE_SECTIONS,
  TOURNAMENT_SUMMARY,
  type RuleEntry,
} from '../data/rules'
import { TOURNAMENT } from '../data/home'
import { ORGANIZERS } from '../data/contact'
import { BRACKET_DEFAULT_H, BRACKET_HEADER_H, drawBracket } from './pdfBracket'

type RGB = [number, number, number]

const C = {
  ink: [10, 31, 68] as RGB,
  ink900: [6, 20, 46] as RGB,
  gold: [255, 194, 26] as RGB,
  flame: [230, 57, 70] as RGB,
  flameDark: [193, 18, 31] as RGB,
  text: [31, 42, 68] as RGB,
  muted: [90, 103, 133] as RGB,
  surface: [244, 246, 250] as RGB,
  line: [227, 232, 240] as RGB,
  white: [255, 255, 255] as RGB,
  noteBg: [253, 236, 238] as RGB,
  goldBg: [255, 246, 220] as RGB,
  pitch: [22, 133, 80] as RGB,
  pitchBg: [226, 244, 235] as RGB,
}

// A4 in points
const PAGE_W = 595.28
const PAGE_H = 841.89
const M = 48 // side margin
const CONTENT_W = PAGE_W - M * 2
const FOOTER_Y = PAGE_H - 36
const BOTTOM_LIMIT = PAGE_H - 70

const loadImage = async (src: string): Promise<{ data: string; w: number; h: number } | null> => {
  try {
    const blob = await (await fetch(src)).blob()
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
    const size = await new Promise<{ w: number; h: number }>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight })
      img.onerror = reject
      img.src = data
    })
    return { data, ...size }
  } catch {
    return null // logos are decoration; never block the download
  }
}

const formatFee = (n: number) => `Rs. ${n.toLocaleString('en-IN')}`

/** Download the rulebook in the browser. */
export async function downloadRulebook(): Promise<void> {
  const doc = await buildRulebook()
  doc.save('ICCT27_Rulebook.pdf')
}

/** Build the rulebook document (separate from saving, so it can be tested). */
export async function buildRulebook() {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true })
  doc.setProperties({
    title: "ICCT'27 – Official Rules & Regulations",
    subject: 'Inter Church Cricket Tournament rulebook',
    author: "CSI St. Peter's Church, Rathinapuri Youth Fellowship",
  })

  const fill = (c: RGB) => doc.setFillColor(c[0], c[1], c[2])
  const stroke = (c: RGB) => doc.setDrawColor(c[0], c[1], c[2])
  const color = (c: RGB) => doc.setTextColor(c[0], c[1], c[2])
  const font = (style: 'normal' | 'bold', size: number) => {
    doc.setFont('helvetica', style)
    doc.setFontSize(size)
  }

  const [leftLogo, rightLogo] = await Promise.all([loadImage('/adonailogo.png'), loadImage('/churchlogo.png')])

  /* ---------------- Cover header (page 1) ---------------- */
  const HEADER_H = 178
  fill(C.ink)
  doc.rect(0, 0, PAGE_W, HEADER_H, 'F')
  // subtle diagonal stripes (slightly lighter navy, like the website's hero)
  fill([15, 39, 80])
  for (let x = -HEADER_H; x < PAGE_W; x += 30) {
    const w = 10
    doc.triangle(x, HEADER_H, x + w, HEADER_H, x + w + HEADER_H, 0, 'F')
    doc.triangle(x, HEADER_H, x + w + HEADER_H, 0, x + HEADER_H, 0, 'F')
  }
  // bottom bands
  fill(C.gold)
  doc.rect(0, HEADER_H, PAGE_W, 5, 'F')
  fill(C.flame)
  doc.rect(0, HEADER_H + 5, PAGE_W, 2, 'F')

  const LOGO = 66
  const drawLogo = (logo: typeof leftLogo, x: number) => {
    if (!logo) return
    const scale = Math.min(LOGO / logo.w, LOGO / logo.h)
    const w = logo.w * scale
    const h = logo.h * scale
    doc.addImage(logo.data, 'PNG', x + (LOGO - w) / 2, 36 + (LOGO - h) / 2, w, h, undefined, 'FAST')
  }
  drawLogo(leftLogo, M)
  drawLogo(rightLogo, PAGE_W - M - LOGO)

  // Title: white "ICCT" + gold "'27"
  font('bold', 46)
  const partA = 'ICCT'
  const partB = "'27"
  const titleW = doc.getTextWidth(partA) + doc.getTextWidth(partB)
  const titleX = (PAGE_W - titleW) / 2
  color(C.white)
  doc.text(partA, titleX, 84)
  color(C.gold)
  doc.text(partB, titleX + doc.getTextWidth(partA), 84)

  font('bold', 10)
  color([200, 211, 230])
  doc.text('INTER CHURCH CRICKET TOURNAMENT', PAGE_W / 2, 106, { align: 'center', charSpace: 2 })

  font('bold', 15)
  color(C.gold)
  doc.text('OFFICIAL RULES & REGULATIONS', PAGE_W / 2, 136, { align: 'center', charSpace: 1 })

  font('normal', 9.5)
  color([200, 211, 230])
  doc.text(
    `Season ${TOURNAMENT.season}  ·  ${TOURNAMENT.city}  ·  CSI St. Peter's Church, Rathinapuri Youth Fellowship`,
    PAGE_W / 2,
    156,
    { align: 'center' }
  )

  /* ---------------- Quick facts strip ---------------- */
  let y = HEADER_H + 30
  const facts = [
    {
      label: 'DATES',
      value: `${new Date(TOURNAMENT.firstBall).getDate()}–${new Date(TOURNAMENT.lastDay).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })}`,
    },
    { label: 'FORMAT', value: '16-team knockout' },
    { label: 'OVERS', value: '8 · SF & Final 10' },
    { label: 'ENTRY', value: `${formatFee(TOURNAMENT.entryFee)} / team` },
  ]
  const GAP = 10
  const boxW = (CONTENT_W - GAP * (facts.length - 1)) / facts.length
  const BOX_H = 50
  facts.forEach((f, i) => {
    const x = M + i * (boxW + GAP)
    fill(C.surface)
    stroke(C.line)
    doc.setLineWidth(0.8)
    doc.roundedRect(x, y, boxW, BOX_H, 6, 6, 'FD')
    fill(i === 3 ? C.flame : C.gold)
    doc.rect(x, y + 10, 3, BOX_H - 20, 'F')
    font('bold', 7.5)
    color(C.muted)
    doc.text(f.label, x + 12, y + 19, { charSpace: 1 })
    font('bold', 11)
    color(C.ink)
    doc.text(f.value, x + 12, y + 36, { maxWidth: boxW - 18 })
  })
  y += BOX_H + 34

  /* ---------------- Continuation pages ---------------- */
  const newPage = () => {
    doc.addPage()
    fill(C.ink)
    doc.rect(0, 0, PAGE_W, 34, 'F')
    fill(C.gold)
    doc.rect(0, 34, PAGE_W, 3, 'F')
    font('bold', 11)
    color(C.white)
    doc.text('ICCT', M, 22)
    color(C.gold)
    doc.text("'27", M + doc.getTextWidth('ICCT'), 22)
    font('normal', 9)
    color([200, 211, 230])
    doc.text('Official Rules & Regulations', PAGE_W - M, 22, { align: 'right' })
    y = 66
  }
  const ensure = (needed: number) => {
    if (y + needed > BOTTOM_LIMIT) newPage()
  }

  /* ---------------- Shared pieces ---------------- */
  const RULE_FONT = 10.5
  const LINE_H = 15
  const TEXT_X = M + 32
  const TEXT_W = CONTENT_W - 32

  /** Section heading: gold number badge (or a gold bar when unnumbered) + title + rule */
  const heading = (title: string, no?: number) => {
    if (no !== undefined) {
      fill(C.gold)
      doc.roundedRect(M, y - 15, 22, 22, 4, 4, 'F')
      font('bold', 11)
      color(C.ink)
      doc.text(String(no), M + 11, y + 0.5, { align: 'center' })
    } else {
      fill(C.gold)
      doc.roundedRect(M, y - 15, 5, 22, 1.5, 1.5, 'F')
    }
    font('bold', 15)
    color(C.ink)
    doc.text(title.toUpperCase(), M + (no !== undefined ? 32 : 14), y + 1, { charSpace: 0.5 })
    y += 12
    stroke(C.line)
    doc.setLineWidth(1)
    doc.line(M, y, PAGE_W - M, y)
    y += 20
  }

  /** Plain paragraph */
  const paragraph = (text: string, size = 10, c: RGB = C.text) => {
    font('normal', size)
    const lines = doc.splitTextToSize(text, CONTENT_W) as string[]
    ensure(lines.length * size * 1.45)
    color(c)
    doc.text(lines, M, y, { lineHeightFactor: 1.45 })
    y += lines.length * size * 1.45 + 6
  }

  /** Tinted callout with a coloured left bar */
  const callout = (text: string, bg: RGB, bar: RGB, bold = false) => {
    font(bold ? 'bold' : 'normal', 9.5)
    const lines = doc.splitTextToSize(text, CONTENT_W - 28) as string[]
    const h = 18 + lines.length * 13
    ensure(h + 6)
    fill(bg)
    doc.roundedRect(M, y, CONTENT_W, h, 5, 5, 'F')
    fill(bar)
    doc.rect(M, y, 3.5, h, 'F')
    color(C.text)
    doc.text(lines, M + 16, y + 13 + 4, { lineHeightFactor: 13 / 9.5 })
    y += h + 14
  }

  /** Lay out a rule into lines; a bold lead term shares the first line */
  type Line = { lead?: string; leadW?: number; text: string }
  const layoutRule = (rule: RuleEntry): Line[] => {
    if (typeof rule === 'string') {
      font('normal', RULE_FONT)
      return (doc.splitTextToSize(rule, TEXT_W) as string[]).map((text) => ({ text }))
    }
    const lead = `${rule.term}: `
    font('bold', RULE_FONT)
    const leadW = doc.getTextWidth(lead)
    font('normal', RULE_FONT)
    const lines: Line[] = []
    let cur = ''
    let limit = TEXT_W - leadW
    rule.text.split(' ').forEach((word) => {
      const next = cur ? `${cur} ${word}` : word
      if (cur && doc.getTextWidth(next) > limit) {
        lines.push({ text: cur })
        cur = word
        limit = TEXT_W
      } else cur = next
    })
    if (cur || !lines.length) lines.push({ text: cur })
    lines[0] = { ...lines[0], lead, leadW }
    return lines
  }

  /** Two-column label/value table */
  const keyValueTable = (rows: { label: string; value: string }[]) => {
    const LABEL_W = 190
    const VALUE_W = CONTENT_W - LABEL_W - 24
    rows.forEach((r, i) => {
      font('normal', 10)
      const vLines = doc.splitTextToSize(r.value, VALUE_W) as string[]
      font('bold', 9.5)
      const lLines = doc.splitTextToSize(r.label, LABEL_W - 16) as string[]
      const h = Math.max(vLines.length, lLines.length) * 13 + 12
      ensure(h)
      if (i % 2 === 0) {
        fill(C.surface)
        doc.rect(M, y, CONTENT_W, h, 'F')
      }
      color(C.muted)
      doc.text(lLines, M + 10, y + 16, { lineHeightFactor: 13 / 9.5 })
      font('bold', 10)
      color(C.ink)
      doc.text(vLines, M + LABEL_W, y + 16, { lineHeightFactor: 1.3 })
      y += h
    })
    stroke(C.line)
    doc.setLineWidth(0.8)
    doc.line(M, y, PAGE_W - M, y)
    y += 16
  }

  /** 8-over vs 10-over comparison */
  const matchRulesTable = () => {
    const RULE_W = CONTENT_W * 0.5
    const COL_W = (CONTENT_W - RULE_W) / 2
    const HEAD_H = 34
    const ROW_H = 24
    ensure(HEAD_H + ROW_H * 2)
    fill(C.ink)
    doc.roundedRect(M, y, CONTENT_W, HEAD_H, 4, 4, 'F')
    doc.rect(M, y + HEAD_H - 6, CONTENT_W, 6, 'F')
    font('bold', 7.5)
    color([200, 211, 230])
    doc.text('RULE', M + 10, y + 20, { charSpace: 0.8 })
    ;[MATCH_RULES_COLUMNS.short, MATCH_RULES_COLUMNS.long].forEach((c, i) => {
      const cx = M + RULE_W + i * COL_W + 10
      font('bold', 10.5)
      color(i === 1 ? C.gold : C.white)
      doc.text(c.title.toUpperCase(), cx, y + 15, { charSpace: 0.4 })
      font('normal', 7.5)
      color([200, 211, 230])
      doc.text(c.sub, cx, y + 26)
    })
    y += HEAD_H
    MATCH_RULES_TABLE.forEach((row, i) => {
      font('normal', 9.5)
      const lines = doc.splitTextToSize(row.rule, RULE_W - 16) as string[]
      const h = Math.max(ROW_H, lines.length * 12 + 12)
      ensure(h)
      if (i % 2 === 1) {
        fill(C.surface)
        doc.rect(M, y, CONTENT_W, h, 'F')
      }
      color(C.text)
      doc.text(lines, M + 10, y + 15, { lineHeightFactor: 12 / 9.5 })
      font('bold', 10)
      color(C.ink)
      doc.text(row.short, M + RULE_W + 10, y + 15)
      doc.text(row.long, M + RULE_W + COL_W + 10, y + 15)
      y += h
    })
    stroke(C.line)
    doc.setLineWidth(0.8)
    doc.line(M, y, PAGE_W - M, y)
    y += 22
  }

  /* ---------------- Important note ---------------- */
  font('normal', 10)
  const noteLines = doc.splitTextToSize(IMPORTANT_NOTE, CONTENT_W - 36) as string[]
  const NOTE_H = 40 + noteLines.length * 14
  ensure(NOTE_H + 10)
  fill(C.noteBg)
  doc.roundedRect(M, y, CONTENT_W, NOTE_H, 6, 6, 'F')
  fill(C.flame)
  doc.rect(M, y, 4, NOTE_H, 'F')
  font('bold', 12)
  color(C.flameDark)
  doc.text('IMPORTANT NOTE', M + 20, y + 22, { charSpace: 0.8 })
  font('normal', 10)
  color(C.text)
  doc.text(noteLines, M + 20, y + 40, { lineHeightFactor: 1.4 })
  y += NOTE_H + 26

  /* ---------------- Tournament at a glance ---------------- */
  ensure(140)
  heading('Tournament at a glance')
  paragraph(TOURNAMENT_SUMMARY, 10.5)
  y += 4
  keyValueTable(AT_A_GLANCE)
  callout(OVERS_DECISION_NOTE, C.goldBg, C.gold)
  y += 12

  /* ---------------- Rule sections ---------------- */
  RULE_SECTIONS.forEach((section, si) => {
    const layouts = section.rules.map(layoutRule)
    const ruleHeights = layouts.map((l) => l.length * LINE_H + 7)
    const tableH = section.id === 'match' ? 34 + 24 * MATCH_RULES_TABLE.length + 22 : 0
    const introH = section.intro ? 45 : 0
    const sectionH = 32 + tableH + introH + ruleHeights.reduce((a, b) => a + b, 0)
    // Keep short sections whole; long ones at least keep the heading with what follows it
    ensure(sectionH < 300 ? sectionH : 32 + (tableH ? 34 + 48 : introH + (ruleHeights[0] ?? 0)))

    heading(section.title, si + 1)
    if (section.id === 'match') matchRulesTable()
    if (section.intro) callout(section.intro, C.pitchBg, C.pitch, true)

    layouts.forEach((lines, ri) => {
      ensure(lines.length * LINE_H + 4)
      font('bold', RULE_FONT)
      color(C.flame)
      doc.text(`${si + 1}.${ri + 1}`, TEXT_X - 8, y, { align: 'right' })
      lines.forEach((line, li) => {
        let x = TEXT_X
        if (line.lead) {
          font('bold', RULE_FONT)
          color(C.ink)
          doc.text(line.lead, x, y + li * LINE_H)
          x += line.leadW ?? 0
        }
        font('normal', RULE_FONT)
        color(C.text)
        doc.text(line.text, x, y + li * LINE_H)
      })
      y += lines.length * LINE_H + 7
    })
    y += 16
  })

  /* ---------------- Fixtures ---------------- */
  ensure(32 + 60 + BRACKET_HEADER_H + BRACKET_DEFAULT_H)
  heading('Fixtures · knockout draw')
  paragraph(FIXTURES_NOTE)
  y += 4
  font('bold', 10.5)
  color(C.ink)
  doc.text(BRACKET_CAPTION, M, y)
  font('normal', 8.5)
  color(C.muted)
  doc.text(BRACKET_SUBCAPTION, M, y + 12)
  y += 30
  y = drawBracket(doc, { x: M, y, width: CONTENT_W }) + 30

  /* ---------------- Awards ---------------- */
  const AWARD_COLS = 3
  const AWARD_GAP = 10
  const AWARD_W = (CONTENT_W - AWARD_GAP * (AWARD_COLS - 1)) / AWARD_COLS
  const AWARD_H = 40
  const awardRows = Math.ceil(AWARDS.length / AWARD_COLS)
  ensure(32 + awardRows * (AWARD_H + AWARD_GAP))
  heading('Awards')
  AWARDS.forEach((a, i) => {
    const ax = M + (i % AWARD_COLS) * (AWARD_W + AWARD_GAP)
    const ay = y + Math.floor(i / AWARD_COLS) * (AWARD_H + AWARD_GAP)
    const champion = i === 0
    fill(champion ? C.ink : C.surface)
    stroke(champion ? C.ink : C.line)
    doc.setLineWidth(0.8)
    doc.roundedRect(ax, ay, AWARD_W, AWARD_H, 5, 5, 'FD')
    fill(C.gold)
    doc.rect(ax, ay + 9, 3, AWARD_H - 18, 'F')
    font('bold', 11)
    color(champion ? C.gold : C.ink)
    doc.text(a.title, ax + 13, a.detail ? ay + 18 : ay + AWARD_H / 2 + 4)
    if (a.detail) {
      font('normal', 8)
      color(champion ? [200, 211, 230] : C.muted)
      doc.text(a.detail, ax + 13, ay + 30)
    }
  })
  y += awardRows * (AWARD_H + AWARD_GAP) + 20

  /* ---------------- Contact ---------------- */
  const contacts = ORGANIZERS.slice(0, 2)
  if (contacts.length) {
    ensure(54)
    font('bold', 8)
    color(C.muted)
    doc.text('QUESTIONS? CONTACT THE ORGANISERS', M, y, { charSpace: 1 })
    y += 16
    font('normal', 10)
    color(C.text)
    contacts.forEach((p, i) => {
      const colX = M + i * (CONTENT_W / 2)
      font('bold', 10)
      doc.text(p.name, colX, y)
      font('normal', 9.5)
      color(C.muted)
      doc.text(`${p.role}  ·  ${p.phone}`, colX, y + 14)
      color(C.text)
    })
  }

  /* ---------------- Footer on every page ---------------- */
  const total = doc.getNumberOfPages()
  const generated = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
  for (let i = 1; i <= total; i++) {
    doc.setPage(i)
    stroke(C.gold)
    doc.setLineWidth(1.2)
    doc.line(M, FOOTER_Y - 12, PAGE_W - M, FOOTER_Y - 12)
    font('normal', 8)
    color(C.muted)
    doc.text(`ICCT'27 · Official Rules & Regulations · Updated ${generated}`, M, FOOTER_Y)
    doc.text(`Page ${i} of ${total}`, PAGE_W - M, FOOTER_Y, { align: 'right' })
  }

  return doc
}
