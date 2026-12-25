/**
 * Home Page Data
 * Contains announcements and hero section information
 */

import { Trophy, MapPin, Calendar, Users } from 'lucide-react'

/**
 * Announcements with images for carousel
 */


/**
 * Tournament facts — single source for the Home page.
 * Update dates / fee here and every section follows.
 */
export const TOURNAMENT = {
  season: 4,
  registrationOpens: '2026-12-27T17:00:00+05:30', // India Standard Time — 27 Dec 2026, 5:00 PM
  registrationCloses: '2026-12-24T11:00:00', // local time — 24 Dec 2026, 11:00 AM
  firstBall: '2027-01-23T00:00:00', // day 1
  lastDay: '2027-01-24T00:00:00', // final day
  entryFee: 2027,
  minPlayers: 17,
  maxPlayers: 17,
  format: 'Red Tennis Ball',
  city: 'Coimbatore',
  pastSeasons: ["'17", "'25", "'26"],
}

/**
 * Hero Section Information
 */
export const HERO_SECTION = {
  mainTitle: "ICCT'27",
  subTitle: 'Inter Church Cricket Tournament',
  tagline: 'Experience the Ultimate Cricket Championship',
  description:
    '',
}

/**
 * Features/Highlights
 */
export const TOURNAMENT_HIGHLIGHTS = [
  {
    icon: Trophy,
    title: 'Trophies',
    value: 'TROPHIES & SPECIAL PRIZES',
    color: 'text-accent',
  },
  {
    icon: MapPin,
    title: 'Venue',
    value: 'TBA ',
    color: 'text-blue-400',
  },
  {
    icon: Calendar,
    title: 'Dates',
    value: '23/01/2026 - 24/01/2026',
    color: 'text-green-400',
  },
  {
    icon: Users,
    title: 'Teams Registered',
    value: '0',
    color: 'text-purple-400',
  },
]
