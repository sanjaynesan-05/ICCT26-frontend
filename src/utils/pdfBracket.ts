/**
 * Draws the 16-team knockout bracket (M1 → M15) into a jsPDF document.
 * Shared by the rulebook (template draw) and the fixtures PDF (live teams).
 */

import type { jsPDF } from 'jspdf'
import { KNOCKOUT_ROUNDS } from '../data/rules'
import { type Match, formatScore, hasScore, mapBracket } from './fixtures'

type RGB = [number, number, number]

const C = {
  ink: [10, 31, 68] as RGB,
  gold: [255, 194, 26] as RGB,
  goldSoft: [255, 243, 209] as RGB,
  flame: [230, 57, 70] as RGB,
  text: [31, 42, 68] as RGB,
  muted: [90, 103, 133] as RGB,
  faint: [150, 160, 182] as RGB,
  line: [200, 208, 222] as RGB,
  border: [227, 232, 240] as RGB,
  white: [255, 255, 255] as RGB,
}

interface Options {
  x: number
  y: number
  width: number
  /** Height of the match area (round headers are drawn above it) */
  height?: number
  matches?: Match[] | null
}

export const BRACKET_HEADER_H = 30
export const BRACKET_DEFAULT_H = 372

/** Draws the bracket and returns the y just below it. */
export function drawBracket(doc: jsPDF, { x, y, width, height = BRACKET_DEFAULT_H, matches }: Options): number {
  const fill = (c: RGB) => doc.setFillColor(c[0], c[1], c[2])
  const stroke = (c: RGB) => doc.setDrawColor(c[0], c[1], c[2])
  const color = (c: RGB) => doc.setTextColor(c[0], c[1], c[2])
  const font = (style: 'normal' | 'bold', size: number) => {
    doc.setFont('helvetica', style)
    doc.setFontSize(size)
  }
  const fit = (text: string, maxW: number) => {
    if (doc.getTextWidth(text) <= maxW) return text
    let t = text
    while (t.length > 1 && doc.getTextWidth(`${t}…`) > maxW) t = t.slice(0, -1)
    return `${t.trimEnd()}…`
  }

  const filled = mapBracket(matches)
  const cols = KNOCKOUT_ROUNDS.length
  const GAP = 22
  const BOX_W = (width - GAP * (cols - 1)) / cols
  const BOX_H = 38
  const top = y + BRACKET_HEADER_H

  KNOCKOUT_ROUNDS.forEach((round, ri) => {
    const colX = x + ri * (BOX_W + GAP)

    // Round header
    font('bold', 9)
    color(C.ink)
    doc.text(round.title.toUpperCase(), colX, y + 10, { charSpace: 0.4 })
    const tenOvers = round.overs.startsWith('10')
    font('bold', 6.5)
    const pillW = doc.getTextWidth(round.overs.toUpperCase()) + 10
    fill(tenOvers ? C.gold : C.border)
    doc.roundedRect(colX, y + 15, pillW, 10, 5, 5, 'F')
    color(tenOvers ? C.ink : C.muted)
    doc.text(round.overs.toUpperCase(), colX + 5, y + 22)

    const slotH = height / round.matches.length
    round.matches.forEach((slot, mi) => {
      const cy = top + slotH * (mi + 0.5)
      const by = cy - BOX_H / 2
      const isFinal = slot.no === 15
      const m = filled.get(slot.no)

      // Connectors to the next round
      if (ri < cols - 1) {
        const midX = colX + BOX_W + GAP / 2
        stroke(C.line)
        doc.setLineWidth(0.8)
        doc.line(colX + BOX_W, cy, midX, cy)
        if (mi % 2 === 0) {
          const partnerY = top + slotH * (mi + 1.5)
          doc.line(midX, cy, midX, partnerY)
          doc.line(midX, (cy + partnerY) / 2, midX + GAP / 2, (cy + partnerY) / 2)
        }
      }

      // Box
      fill(isFinal ? C.goldSoft : C.white)
      stroke(isFinal ? C.gold : C.border)
      doc.setLineWidth(isFinal ? 1.4 : 0.8)
      doc.roundedRect(colX, by, BOX_W, BOX_H, 4, 4, 'FD')

      // Label: M9 · QF1
      font('bold', 7)
      color(isFinal ? C.ink : C.muted)
      doc.text(`M${slot.no}${slot.tag ? ` · ${slot.tag}` : ''}`.toUpperCase(), colX + 6, by + 10, { charSpace: 0.3 })
      if (m?.status === 'live') {
        color(C.flame)
        doc.text('LIVE', colX + BOX_W - 6, by + 10, { align: 'right' })
      }

      // Teams
      const winner = m?.result?.winner
      const sides = [
        { name: m?.team1 || slot.home, score: m && hasScore(m.team1_first_innings_runs) ? formatScore(m.team1_first_innings_runs, m.team1_first_innings_wickets) : '' },
        { name: m?.team2 || slot.away, score: m && hasScore(m.team2_first_innings_runs) ? formatScore(m.team2_first_innings_runs, m.team2_first_innings_wickets) : '' },
      ]
      sides.forEach((side, si) => {
        const ty = by + 21 + si * 10
        const won = !!winner && winner === side.name
        const lost = !!winner && !won
        font('bold', 6.5)
        const scoreW = side.score ? doc.getTextWidth(side.score) + 4 : 0
        font(m && !lost ? 'bold' : 'normal', 7.5)
        color(!m ? C.muted : lost ? C.faint : C.ink)
        doc.text(fit(side.name, BOX_W - 12 - scoreW), colX + 6, ty)
        if (side.score) {
          font('bold', 6.5)
          color(lost ? C.faint : C.text)
          doc.text(side.score, colX + BOX_W - 6, ty, { align: 'right' })
        }
        if (won) {
          fill(C.gold)
          doc.rect(colX, ty - 6.5, 2.5, 8, 'F')
        }
      })
    })
  })

  return top + height
}
