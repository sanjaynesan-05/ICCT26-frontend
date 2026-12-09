import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, type ReactNode } from 'react'
import {
  AlertCircle,
  BarChart3,
  CalendarDays,
  Check,
  CheckCircle,
  Clock,
  Coins,
  Edit2,
  ExternalLink,
  Flag,
  Link as LinkIcon,
  Loader2,
  MoreHorizontal,
  Play,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Trophy,
  X,
} from 'lucide-react'
import { AdminButton, AdminHeader } from '../../components/admin/AdminShell'
import Portal from '../../components/Portal'
import { cn } from '../../lib/utils'
import { apiService } from '../../services/api'

interface MatchResult {
  winner: string
  margin: number
  marginType: 'runs' | 'wickets'
  wonByBattingFirst: boolean
}

interface Match {
  id: number
  round: string
  round_number: number
  match_number: number
  team1: string
  team2: string
  status: 'scheduled' | 'live' | 'completed'
  toss_winner?: string | null
  toss_choice?: 'bat' | 'bowl' | null
  scheduled_start_time?: string | null
  actual_start_time?: string | null
  match_end_time?: string | null
  team1_first_innings_score?: number | null
  team2_first_innings_score?: number | null
  team1_first_innings_runs?: number | null
  team1_first_innings_wickets?: number | null
  team2_first_innings_runs?: number | null
  team2_first_innings_wickets?: number | null
  team1_runs?: number | null
  team1_wickets?: number | null
  team2_runs?: number | null
  team2_wickets?: number | null
  match_score_url?: string | null
  result?: MatchResult
  created_at?: string
  updated_at?: string
}

interface FormData {
  round: string
  round_number: number
  match_number: number
  team1: string
  team2: string
  scheduled_start_time?: string
}

interface ResultFormData {
  winner: string
  margin: number
  marginType: 'runs' | 'wickets'
  wonByBattingFirst: boolean
}

interface Team {
  id?: string | number
  name?: string
  teamId?: string
  team_id?: string
  teamName?: string
  team_name?: string
}

const ScheduleManager = () => {
  const [matches, setMatches] = useState<Match[]>([])
  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [teamsLoading, setTeamsLoading] = useState(false)

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showResultModal, setShowResultModal] = useState(false)
  const [showTossModal, setShowTossModal] = useState(false)
  const [showScoresModal, setShowScoresModal] = useState(false)
  const [showScoreUrlModal, setShowScoreUrlModal] = useState(false)
  const [showTimingModal, setShowTimingModal] = useState(false)
  
  // 4-Stage Workflow Modals
  const [showStartMatchModal, setShowStartMatchModal] = useState(false)
  const [showFirstInningsModal, setShowFirstInningsModal] = useState(false)
  const [showSecondInningsModal, setShowSecondInningsModal] = useState(false)
  const [showFinishMatchModal, setShowFinishMatchModal] = useState(false)
  
  const [editingMatch, setEditingMatch] = useState<Match | null>(null)

  // Form states
  const [formData, setFormData] = useState<FormData>({
    round: 'Round of 16',
    round_number: 1,
    match_number: 0,
    team1: '',
    team2: '',
    scheduled_start_time: ''
  })

  const [resultForm, setResultForm] = useState<ResultFormData>({
    winner: '',
    margin: 0,
    marginType: 'runs',
    wonByBattingFirst: true
  })

  const [tossForm, setTossForm] = useState({
    toss_winner: '',
    toss_choice: 'bat' as 'bat' | 'bowl'
  })

  const [scoresForm, setScoresForm] = useState({
    team1_runs: '',
    team1_wickets: '0',
    team2_runs: '',
    team2_wickets: '0'
  })

  const [scoreUrlForm, setScoreUrlForm] = useState({
    match_score_url: ''
  })

  const [timingForm, setTimingForm] = useState({
    scheduled_start_time: '',
    actual_start_time: '',
    match_end_time: ''
  })

  // 4-Stage Workflow Forms
  const [startMatchForm, setStartMatchForm] = useState({
    toss_winner: '',
    toss_choice: 'bat' as 'bat' | 'bowl',
    match_score_url: '',
    actual_start_time: ''
  })

  const [firstInningsForm, setFirstInningsForm] = useState({
    batting_team: '',
    runs: 0,
    wickets: 0
  })

  const [secondInningsForm, setSecondInningsForm] = useState({
    batting_team: '',
    runs: 0,
    wickets: 0
  })

  const [finishMatchForm, setFinishMatchForm] = useState({
    winner: '',
    margin: 0,
    margin_type: 'runs' as 'runs' | 'wickets',
    match_end_time: ''
  })

  // Filter state
  const [filterStatus, setFilterStatus] = useState<'all' | 'scheduled' | 'live' | 'completed'>('all')

  // Fetch matches and teams on mount
  useEffect(() => {
    fetchMatches()
    fetchTeams()
  }, [])

  const fetchMatches = async () => {
    try {
      setLoading(true)
      const response = await apiService.getAllMatches()
      const matchesData = response.data || []
      
      // Normalize backend status: convert 'done' to 'completed' for consistent UI
      const normalizedMatches = matchesData.map((match: any) => ({
        ...match,
        status: match.status === 'done' ? 'completed' : match.status
      }))
      
      setMatches(normalizedMatches)
      setError(null)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch matches')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchTeams = async () => {
    try {
      setTeamsLoading(true)
      // Try to fetch teams from the API service
      try {
        const response = await apiService.getAllTeams()
        const teamsList = response.data || response.teams || response || []
        console.log('Fetched teams:', teamsList)
        setTeams(teamsList)
      } catch (e) {
        console.warn('Failed to fetch teams:', e)
        setTeams([])
      }
    } catch (err: any) {
      console.error('Failed to fetch teams:', err)
    } finally {
      setTeamsLoading(false)
    }
  }

  const handleRefresh = () => {
    fetchMatches()
    fetchTeams()
  }

  const handleCreateMatch = async () => {
    if (!formData.team1 || !formData.team2) {
      setError('Please fill all fields')
      return
    }

    try {
      // Clean up empty scheduled_start_time
      const createData = {
        ...formData,
        scheduled_start_time: formData.scheduled_start_time ? formData.scheduled_start_time : undefined
      }
      await apiService.createMatch(createData)
      setSuccess('Match created successfully!')
      setShowCreateModal(false)
      setFormData({
        round: 'Round of 16',
        round_number: 1,
        match_number: 0,
        team1: '',
        team2: '',
        scheduled_start_time: ''
      })
      await fetchMatches()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Error creating match')
      console.error(err)
    }
  }

  const handleUpdateMatch = async () => {
    if (!editingMatch) return

    try {
      // Clean up empty scheduled_start_time
      const updateData = {
        ...formData,
        scheduled_start_time: formData.scheduled_start_time ? formData.scheduled_start_time : undefined
      }
      await apiService.updateMatch(editingMatch.id, updateData)
      setSuccess('Match updated successfully!')
      setShowEditModal(false)
      setEditingMatch(null)
      await fetchMatches()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Error updating match')
      console.error(err)
    }
  }

  const handleDeleteMatch = async (matchId: number) => {
    if (!window.confirm('Are you sure you want to delete this match?')) return

    try {
      await apiService.deleteMatch(matchId)
      setSuccess('Match deleted successfully!')
      await fetchMatches()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Error deleting match')
      console.error(err)
    }
  }

  const handleUpdateStatus = async (matchId: number, newStatus: 'scheduled' | 'live' | 'completed') => {
    try {
      await apiService.updateMatchStatus(matchId, newStatus)
      setSuccess(`Match status updated to ${newStatus}!`)
      await fetchMatches()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Error updating status')
      console.error(err)
    }
  }

  const handleSetResult = async (matchId: number) => {
    // Validation
    if (!resultForm.winner) {
      setError('Please select the winning team')
      return
    }
    
    if (resultForm.margin <= 0) {
      setError(`Please enter ${resultForm.wonByBattingFirst ? 'runs difference' : 'wickets remaining'} (must be greater than 0)`)
      return
    }

    if (resultForm.wonByBattingFirst && resultForm.margin > 999) {
      setError('Runs difference cannot exceed 999')
      return
    }

    if (!resultForm.wonByBattingFirst && resultForm.margin > 10) {
      setError('Wickets remaining cannot exceed 10')
      return
    }

    try {
      await apiService.setMatchResult(matchId, resultForm)
      setSuccess('Match result saved successfully!')
      setShowResultModal(false)
      setResultForm({ winner: '', margin: 0, marginType: 'runs', wonByBattingFirst: true })
      await fetchMatches()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Error setting result')
      console.error(err)
    }
  }

  const handleUpdateToss = async (matchId: number) => {
    if (!tossForm.toss_winner) {
      setError('Please select toss winner')
      return
    }

    try {
      await apiService.updateMatchToss(matchId, tossForm)
      setSuccess('Toss details updated successfully!')
      setShowTossModal(false)
      await fetchMatches()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Error updating toss')
      console.error(err)
    }
  }

  const handleUpdateScores = async (matchId: number) => {
    // Validate and parse runs/wickets
    const validateRuns = (runs: string): number | null => {
      const num = parseInt(runs)
      if (isNaN(num) || num < 0 || num > 999) return null
      return num
    }

    const validateWickets = (wickets: string): number | null => {
      const num = parseInt(wickets)
      if (isNaN(num) || num < 0 || num > 10) return null
      return num
    }

    const team1Runs = validateRuns(scoresForm.team1_runs)
    const team1Wickets = validateWickets(scoresForm.team1_wickets)
    const team2Runs = validateRuns(scoresForm.team2_runs)
    const team2Wickets = validateWickets(scoresForm.team2_wickets)

    if (team1Runs === null || team1Wickets === null || team2Runs === null || team2Wickets === null) {
      setError('Please enter valid scores. Runs: 0-999, Wickets: 0-10')
      return
    }

    try {
      await apiService.updateMatchScores(matchId, {
        team1_runs: team1Runs,
        team1_wickets: team1Wickets,
        team2_runs: team2Runs,
        team2_wickets: team2Wickets
      })
      setSuccess('Innings scores updated successfully!')
      setShowScoresModal(false)
      await fetchMatches()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Error updating scores')
      console.error(err)
    }
  }

  const handleUpdateScoreUrl = async (matchId: number) => {
    const url = scoreUrlForm.match_score_url.trim()
    
    if (!url) {
      setError('Please enter a scorecard URL')
      return
    }

    // Validate URL format
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      setError('URL must start with http:// or https://')
      return
    }

    try {
      await apiService.updateMatchScoreUrl(matchId, url)
      setSuccess('Scorecard URL updated successfully!')
      setShowScoreUrlModal(false)
      setScoreUrlForm({ match_score_url: '' })
      await fetchMatches()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Error updating scorecard URL')
      console.error(err)
    }
  }

  const handleUpdateTiming = async (matchId: number) => {
    try {
      await apiService.updateMatchTiming(matchId, timingForm)
      setSuccess('Match timing updated successfully!')
      setShowTimingModal(false)
      await fetchMatches()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Error updating timing')
      console.error(err)
    }
  }

  const openTossModal = (match: Match) => {
    setEditingMatch(match)
    setTossForm({
      toss_winner: match.toss_winner || match.team1,
      toss_choice: match.toss_choice || 'bat'
    })
    setShowTossModal(true)
  }

  const openScoresModal = (match: Match) => {
    setEditingMatch(match)
    setScoresForm({
      team1_runs: match.team1_runs?.toString() || '',
      team1_wickets: match.team1_wickets?.toString() || '0',
      team2_runs: match.team2_runs?.toString() || '',
      team2_wickets: match.team2_wickets?.toString() || '0'
    })
    setShowScoresModal(true)
  }

  const openScoreUrlModal = (match: Match) => {
    setEditingMatch(match)
    setScoreUrlForm({
      match_score_url: match.match_score_url || ''
    })
    setShowScoreUrlModal(true)
  }

  const openTimingModal = (match: Match) => {
    setEditingMatch(match)
    setTimingForm({
      scheduled_start_time: match.scheduled_start_time || '',
      actual_start_time: match.actual_start_time || '',
      match_end_time: match.match_end_time || ''
    })
    setShowTimingModal(true)
  }

  const openEditModal = (match: Match) => {
    setEditingMatch(match)
    setFormData({
      round: match.round,
      round_number: match.round_number,
      match_number: match.match_number,
      team1: match.team1,
      team2: match.team2
    })
    setShowEditModal(true)
  }

  const openResultModal = (match: Match) => {
    setEditingMatch(match)
    if (match.result) {
      setResultForm(match.result)
    } else {
      setResultForm({ winner: match.team1, margin: 0, marginType: 'runs', wonByBattingFirst: true })
    }
    setShowResultModal(true)
  }

  /**
   * 4-STAGE WORKFLOW HANDLERS
   */

  const openStartMatchModal = (match: Match) => {
    setEditingMatch(match)
    setStartMatchForm({
      toss_winner: match.team1,
      toss_choice: 'bat',
      match_score_url: match.match_score_url || '',
      actual_start_time: new Date().toISOString().slice(0, 16)
    })
    setShowStartMatchModal(true)
  }

  const handleStartMatch = async () => {
    if (!editingMatch) return

    if (!startMatchForm.toss_winner) {
      setError('Please select toss winner')
      return
    }

    if (!startMatchForm.match_score_url) {
      setError('Please enter scorecard URL')
      return
    }

    if (!startMatchForm.match_score_url.startsWith('http://') && !startMatchForm.match_score_url.startsWith('https://')) {
      setError('URL must start with http:// or https://')
      return
    }

    try {
      await apiService.startMatch(editingMatch.id, {
        toss_winner: startMatchForm.toss_winner,
        toss_choice: startMatchForm.toss_choice,
        match_score_url: startMatchForm.match_score_url,
        actual_start_time: new Date(startMatchForm.actual_start_time).toISOString()
      })
      setSuccess('Match started successfully!')
      setShowStartMatchModal(false)
      await fetchMatches()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Error starting match')
      console.error(err)
    }
  }

  const openFirstInningsModal = (match: Match) => {
    setEditingMatch(match)
    setFirstInningsForm({
      batting_team: match.team1,
      runs: 0,
      wickets: 0
    })
    setShowFirstInningsModal(true)
  }

  const handleRecordFirstInnings = async () => {
    if (!editingMatch) return

    if (!firstInningsForm.batting_team) {
      setError('Please select batting team')
      return
    }

    if (firstInningsForm.runs < 1 || firstInningsForm.runs > 999) {
      setError('Runs must be between 1-999')
      return
    }

    if (firstInningsForm.wickets < 0 || firstInningsForm.wickets > 10) {
      setError('Wickets must be between 0-10')
      return
    }

    try {
      await apiService.recordFirstInningsScore(editingMatch.id, {
        batting_team: firstInningsForm.batting_team,
        runs: firstInningsForm.runs,
        wickets: firstInningsForm.wickets
      })
      setSuccess('1st innings score recorded!')
      setShowFirstInningsModal(false)
      await fetchMatches()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Error recording 1st innings')
      console.error(err)
    }
  }

  const openSecondInningsModal = (match: Match) => {
    setEditingMatch(match)
    setSecondInningsForm({
      batting_team: match.team2,
      runs: 0,
      wickets: 0
    })
    setShowSecondInningsModal(true)
  }

  const handleRecordSecondInnings = async () => {
    if (!editingMatch) return

    if (!secondInningsForm.batting_team) {
      setError('Please select batting team')
      return
    }

    if (secondInningsForm.runs < 1 || secondInningsForm.runs > 999) {
      setError('Runs must be between 1-999')
      return
    }

    if (secondInningsForm.wickets < 0 || secondInningsForm.wickets > 10) {
      setError('Wickets must be between 0-10')
      return
    }

    try {
      await apiService.recordSecondInningsScore(editingMatch.id, {
        batting_team: secondInningsForm.batting_team,
        runs: secondInningsForm.runs,
        wickets: secondInningsForm.wickets
      })
      setSuccess('2nd innings score recorded!')
      setShowSecondInningsModal(false)
      await fetchMatches()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Error recording 2nd innings')
      console.error(err)
    }
  }

  const openFinishMatchModal = (match: Match) => {
    setEditingMatch(match)
    setFinishMatchForm({
      winner: match.team1,
      margin: 0,
      margin_type: 'runs',
      match_end_time: new Date().toISOString().slice(0, 16)
    })
    setShowFinishMatchModal(true)
  }

  const handleFinishMatch = async () => {
    if (!editingMatch) return

    if (!finishMatchForm.winner) {
      setError('Please select winning team')
      return
    }

    if (finishMatchForm.margin < 1) {
      setError('Margin must be greater than 0')
      return
    }

    if (finishMatchForm.margin_type === 'wickets' && finishMatchForm.margin > 10) {
      setError('Wickets cannot exceed 10')
      return
    }

    if (finishMatchForm.margin_type === 'runs' && finishMatchForm.margin > 999) {
      setError('Runs cannot exceed 999')
      return
    }

    try {
      const response = await apiService.finishMatch(editingMatch.id, {
        winner: finishMatchForm.winner,
        margin: finishMatchForm.margin,
        margin_type: finishMatchForm.margin_type,
        match_end_time: new Date(finishMatchForm.match_end_time).toISOString()
      })
      console.log('Finish Match Response:', response)
      setSuccess('Match finished successfully!')
      setShowFinishMatchModal(false)
      await fetchMatches()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Error finishing match')
      console.error('Error finishing match:', err)
    }
  }

  const filteredMatches = matches.filter(match => {
    if (filterStatus === 'all') return true
    return match.status === filterStatus
  })

  /* ================================================================== */
  /* Presentation helpers (UI only — data logic above is unchanged)      */
  /* ================================================================== */

  // Round presets keep round_number in sync with the round name, so the public
  // Fixtures page groups rounds and fills the knockout bracket (M1–M15) correctly.
  const ROUND_PRESETS = [
    { round: 'Round of 16', round_number: 1 },
    { round: 'Quarter-Final', round_number: 2 },
    { round: 'Semi-Final', round_number: 3 },
    { round: 'Final', round_number: 4 },
  ]

  const teamName = (team: Team, idx: number) => {
    const id = team.teamId || team.team_id || team.id || idx
    return team.teamName || team.team_name || team.name || `Team ${id}`
  }

  const counts = {
    all: matches.length,
    scheduled: matches.filter(m => m.status === 'scheduled').length,
    live: matches.filter(m => m.status === 'live').length,
    completed: matches.filter(m => m.status === 'completed').length,
  }

  const roundGroups = (() => {
    const map = new Map<string, { key: string; round: string; order: number; items: Match[] }>()
    filteredMatches.forEach(m => {
      const key = `${m.round_number}-${m.round}`
      const g = map.get(key) ?? { key, round: m.round || `Round ${m.round_number}`, order: m.round_number, items: [] }
      g.items.push(m)
      map.set(key, g)
    })
    return [...map.values()]
      .sort((a, b) => a.order - b.order || a.round.localeCompare(b.round))
      .map(g => ({ ...g, items: g.items.sort((a, b) => a.match_number - b.match_number) }))
  })()

  const fmtTime = (iso?: string | null) =>
    iso
      ? new Date(iso).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
      : ''

  const score = (runs?: number | null, wkts?: number | null) =>
    runs !== null && runs !== undefined ? `${runs}/${wkts ?? 0}` : ''

  /** Workflow stage: 0 scheduled · 1 live · 2 1st innings in · 3 2nd innings in · 4 completed */
  const stageOf = (m: Match) =>
    m.status === 'completed' ? 4 : m.status !== 'live' ? 0 : !m.team1_first_innings_runs ? 1 : !m.team2_first_innings_runs ? 2 : 3

  const nextAction = (m: Match) => {
    if (m.status === 'scheduled') return { label: 'Start match', icon: Play, run: () => openStartMatchModal(m), tone: 'flame' as const }
    if (m.status === 'live' && !m.team1_first_innings_runs)
      return { label: '1st innings', icon: Save, run: () => openFirstInningsModal(m), tone: 'gold' as const }
    if (m.status === 'live' && m.team1_first_innings_runs && !m.team2_first_innings_runs)
      return { label: '2nd innings', icon: Save, run: () => openSecondInningsModal(m), tone: 'gold' as const }
    if (m.status === 'live') return { label: 'Finish match', icon: Flag, run: () => openFinishMatchModal(m), tone: 'pitch' as const }
    return null
  }

  const openCreate = () => {
    const nextNo = matches.reduce((max, m) => Math.max(max, m.match_number || 0), 0) + 1
    setFormData({ round: 'Round of 16', round_number: 1, match_number: nextNo, team1: '', team2: '', scheduled_start_time: '' })
    setShowCreateModal(true)
  }

  // "More" menu
  const [menuFor, setMenuFor] = useState<number | null>(null)
  useEffect(() => {
    if (menuFor === null) return
    const close = () => setMenuFor(null)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('click', close)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('click', close)
      window.removeEventListener('keydown', onKey)
    }
  }, [menuFor])

  const inputCls =
    'w-full rounded-xl border border-surface-line bg-white px-4 py-3 text-ink placeholder:text-muted-dark/60 input-focus'
  const labelCls = 'mb-1.5 block text-sm font-semibold text-ink'

  const STATUS_TABS: { key: typeof filterStatus; label: string; dot: string }[] = [
    { key: 'all', label: 'All', dot: 'bg-white/60' },
    { key: 'scheduled', label: 'Upcoming', dot: 'bg-gold' },
    { key: 'live', label: 'Live', dot: 'bg-flame-light' },
    { key: 'completed', label: 'Completed', dot: 'bg-pitch-light' },
  ]

  const anyModalOpen =
    showCreateModal || showEditModal || showResultModal || showTossModal || showScoresModal || showScoreUrlModal ||
    showTimingModal || showStartMatchModal || showFirstInningsModal || showSecondInningsModal || showFinishMatchModal

  const closeAllModals = () => {
    setShowCreateModal(false)
    setShowEditModal(false)
    setShowResultModal(false)
    setShowTossModal(false)
    setShowScoresModal(false)
    setShowScoreUrlModal(false)
    setShowTimingModal(false)
    setShowStartMatchModal(false)
    setShowFirstInningsModal(false)
    setShowSecondInningsModal(false)
    setShowFinishMatchModal(false)
  }

  useEffect(() => {
    if (!anyModalOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeAllModals()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anyModalOpen])

  /* ================================================================== */
  /* Render                                                              */
  /* ================================================================== */

  return (
    <div className="min-h-screen bg-ink-900 pb-20">
      <AdminHeader
        backTo="/admin/dashboard"
        title="Schedule"
        subtitle="Matches, toss, scores and results"
        actions={
          <>
            <AdminButton onClick={handleRefresh} disabled={loading}>
              <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} /> Refresh
            </AdminButton>
            <AdminButton tone="gold" onClick={openCreate}>
              <Plus className="h-4 w-4" /> New match
            </AdminButton>
          </>
        }
      />

      <main className="page-container py-8">
        {/* Status cards double as filters */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {STATUS_TABS.map(tab => {
            const active = filterStatus === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterStatus(tab.key)}
                aria-pressed={active}
                className={cn(
                  'rounded-2xl border p-4 text-left transition-colors',
                  active ? 'border-gold bg-gold/10' : 'border-white/10 bg-ink-800 hover:border-white/25'
                )}
              >
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                  <span className={cn('h-2 w-2 rounded-full', tab.dot, tab.key === 'live' && counts.live > 0 && 'animate-live-dot')} />
                  {tab.label}
                </span>
                <span className="mt-2 block font-display text-4xl leading-none text-white tabular-nums">{counts[tab.key]}</span>
              </button>
            )
          })}
        </div>

        {/* Matches */}
        <div className="mt-8">
          {loading && matches.length === 0 ? (
            <div className="space-y-3">
              {[0, 1, 2].map(i => (
                <div key={i} className="card-dark h-28 animate-pulse" />
              ))}
            </div>
          ) : filteredMatches.length === 0 ? (
            <div className="card-dark flex flex-col items-center p-12 text-center">
              <CalendarDays className="h-10 w-10 text-white/30" />
              <p className="mt-3 font-semibold text-white">{matches.length === 0 ? 'No matches yet' : 'No matches in this view'}</p>
              <p className="text-sm text-muted">
                {matches.length === 0 ? 'Create the first fixture to publish the schedule.' : 'Try another filter.'}
              </p>
              {matches.length === 0 && (
                <AdminButton tone="gold" className="mt-5" onClick={openCreate}>
                  <Plus className="h-4 w-4" /> New match
                </AdminButton>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              {roundGroups.map(group => (
                <section key={group.key}>
                  <div className="mb-3 flex items-end justify-between gap-3 border-b border-white/10 pb-2">
                    <h2 className="flex items-center gap-3 text-2xl text-white">
                      <span className="h-5 w-1.5 rounded-full bg-gold" /> {group.round}
                    </h2>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                      {group.items.length} match{group.items.length === 1 ? '' : 'es'}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {group.items.map(match => {
                      const action = nextAction(match)
                      const stage = stageOf(match)
                      const s1 = score(match.team1_first_innings_runs, match.team1_first_innings_wickets)
                      const s2 = score(match.team2_first_innings_runs, match.team2_first_innings_wickets)
                      const winner = match.result?.winner
                      return (
                        <motion.article
                          key={match.id}
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={cn('card-dark p-4 sm:p-5', match.status === 'live' && 'border-flame/50')}
                        >
                          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                            {/* Match no. + status */}
                            <div className="flex items-center gap-3 lg:w-44 lg:shrink-0">
                              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold font-display text-xl text-ink-900">
                                {match.match_number}
                              </span>
                              <div className="min-w-0">
                                <p className="text-xs font-bold uppercase tracking-wider text-muted">Match {match.match_number}</p>
                                {match.status === 'live' ? (
                                  <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-flame/40 bg-flame/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-flame-light">
                                    <span className="h-1.5 w-1.5 rounded-full bg-flame-light animate-live-dot" /> Live
                                  </span>
                                ) : match.status === 'completed' ? (
                                  <span className="mt-1 inline-flex rounded-full border border-pitch/40 bg-pitch/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-pitch-light">
                                    Completed
                                  </span>
                                ) : (
                                  <span className="mt-1 inline-flex rounded-full border border-gold/40 bg-gold/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">
                                    Upcoming
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Teams + details */}
                            <div className="min-w-0 flex-1">
                              <div className="grid grid-cols-[1fr,auto,1fr] items-center gap-3">
                                <div className="min-w-0">
                                  <p className={cn('truncate font-display text-2xl leading-tight', winner === match.team1 ? 'text-gold' : 'text-white')}>
                                    {match.team1}
                                  </p>
                                  {s1 && <p className="font-display text-lg leading-none text-white/80 tabular-nums">{s1}</p>}
                                </div>
                                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-flame-light">vs</span>
                                <div className="min-w-0 text-right">
                                  <p className={cn('truncate font-display text-2xl leading-tight', winner === match.team2 ? 'text-gold' : 'text-white')}>
                                    {match.team2}
                                  </p>
                                  {s2 && <p className="font-display text-lg leading-none text-white/80 tabular-nums">{s2}</p>}
                                </div>
                              </div>

                              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted">
                                {match.result && (
                                  <span className="flex items-center gap-1.5 font-semibold text-gold">
                                    <Trophy className="h-3.5 w-3.5" /> {match.result.winner} won by {match.result.margin} {match.result.marginType}
                                  </span>
                                )}
                                {match.scheduled_start_time && (
                                  <span className="flex items-center gap-1.5">
                                    <Clock className="h-3.5 w-3.5" /> {fmtTime(match.scheduled_start_time)}
                                  </span>
                                )}
                                {match.toss_winner && (
                                  <span className="flex items-center gap-1.5">
                                    <Coins className="h-3.5 w-3.5" /> {match.toss_winner} chose to {match.toss_choice}
                                  </span>
                                )}
                                {match.match_score_url && (
                                  <a href={match.match_score_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-white/80 hover:text-gold">
                                    <ExternalLink className="h-3.5 w-3.5" /> Scorecard
                                  </a>
                                )}
                              </div>

                              {/* Workflow progress */}
                              <div className="mt-3 flex items-center gap-1.5" aria-label={`Progress: step ${stage} of 4`}>
                                {['Start', '1st inn', '2nd inn', 'Result'].map((label, i) => (
                                  <span
                                    key={label}
                                    title={label}
                                    className={cn('h-1.5 flex-1 rounded-full', i < stage ? (stage === 4 ? 'bg-pitch' : 'bg-gold') : 'bg-white/10')}
                                  />
                                ))}
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex shrink-0 items-center gap-2 lg:w-52 lg:justify-end">
                              {action ? (
                                <AdminButton
                                  tone={action.tone === 'pitch' ? 'success' : action.tone === 'flame' ? 'danger' : 'gold'}
                                  onClick={action.run}
                                  className={cn('flex-1 lg:flex-none', action.tone === 'flame' && '!border-0 !bg-flame !text-white hover:!bg-flame-dark')}
                                >
                                  <action.icon className="h-4 w-4" /> {action.label}
                                </AdminButton>
                              ) : (
                                <span className="flex-1 text-xs text-muted lg:flex-none lg:text-right">Match complete</span>
                              )}

                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={e => {
                                    e.stopPropagation()
                                    setMenuFor(menuFor === match.id ? null : match.id)
                                  }}
                                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 text-white/80 transition-colors hover:border-white/40 hover:text-white"
                                  aria-label={`More actions for match ${match.match_number}`}
                                  aria-haspopup="menu"
                                  aria-expanded={menuFor === match.id}
                                >
                                  <MoreHorizontal className="h-5 w-5" />
                                </button>
                                <AnimatePresence>
                                  {menuFor === match.id && (
                                    <motion.div
                                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                                      animate={{ opacity: 1, y: 0, scale: 1 }}
                                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                                      transition={{ duration: 0.12 }}
                                      className="absolute right-0 top-full z-30 mt-2 w-56 overflow-hidden rounded-xl border border-white/10 bg-ink-800 py-1 shadow-card-dark"
                                      role="menu"
                                      onClick={e => e.stopPropagation()}
                                    >
                                      {[
                                        { label: 'Edit details', icon: Edit2, run: () => openEditModal(match) },
                                        { label: 'Toss', icon: Coins, run: () => openTossModal(match) },
                                        { label: 'Scores', icon: BarChart3, run: () => openScoresModal(match) },
                                        { label: 'Scorecard link', icon: LinkIcon, run: () => openScoreUrlModal(match) },
                                        { label: 'Timing', icon: Clock, run: () => openTimingModal(match) },
                                        { label: 'Result', icon: Trophy, run: () => openResultModal(match) },
                                      ].map(item => (
                                        <button
                                          key={item.label}
                                          type="button"
                                          role="menuitem"
                                          onClick={() => {
                                            setMenuFor(null)
                                            item.run()
                                          }}
                                          className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-white/85 hover:bg-white/5 hover:text-white"
                                        >
                                          <item.icon className="h-4 w-4 text-white/50" /> {item.label}
                                        </button>
                                      ))}
                                      <div className="my-1 border-t border-white/10" />
                                      <p className="px-4 pb-1 pt-1.5 text-[10px] font-bold uppercase tracking-wider text-white/40">Set status</p>
                                      {(['scheduled', 'live', 'completed'] as const)
                                        .filter(st => st !== match.status)
                                        .map(st => (
                                          <button
                                            key={st}
                                            type="button"
                                            role="menuitem"
                                            onClick={() => {
                                              setMenuFor(null)
                                              void handleUpdateStatus(match.id, st)
                                            }}
                                            className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-white/85 hover:bg-white/5 hover:text-white"
                                          >
                                            <span className={cn('h-2 w-2 rounded-full', st === 'live' ? 'bg-flame-light' : st === 'completed' ? 'bg-pitch-light' : 'bg-gold')} />
                                            {st === 'scheduled' ? 'Upcoming' : st === 'live' ? 'Live' : 'Completed'}
                                          </button>
                                        ))}
                                      <div className="my-1 border-t border-white/10" />
                                      <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                          setMenuFor(null)
                                          void handleDeleteMatch(match.id)
                                        }}
                                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-flame-light hover:bg-flame/10"
                                      >
                                        <Trash2 className="h-4 w-4" /> Delete match
                                      </button>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </div>
                          </div>
                        </motion.article>
                      )
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* ============================ Notifications ============================ */}
      <Portal>
        <div className="pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[70] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2" aria-live="polite">
          <AnimatePresence>
            {success && (
              <motion.div
                key="ok"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 24 }}
                className="pointer-events-auto flex items-start gap-3 rounded-xl border border-pitch/50 bg-ink-800 p-4 text-pitch-light shadow-card-dark"
                role="status"
              >
                <CheckCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <p className="flex-1 text-sm text-white">{success}</p>
              </motion.div>
            )}
            {error && (
              <motion.div
                key="err"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 24 }}
                className="pointer-events-auto flex items-start gap-3 rounded-xl border border-flame/50 bg-ink-800 p-4 text-flame-light shadow-card-dark"
                role="alert"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <p className="flex-1 text-sm text-white">{error}</p>
                <button type="button" onClick={() => setError(null)} className="text-white/50 hover:text-white" aria-label="Dismiss">
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Portal>

      {/* ============================ Modals ============================ */}

      {/* Create / Edit match */}
      <Modal
        open={showCreateModal || showEditModal}
        onClose={() => {
          setShowCreateModal(false)
          setShowEditModal(false)
        }}
        icon={showEditModal ? Edit2 : Plus}
        title={showEditModal ? 'Edit match' : 'New match'}
        subtitle={showEditModal ? 'Update round, teams or time' : 'Add a fixture to the schedule'}
        primary={{ label: showEditModal ? 'Save changes' : 'Create match', onClick: showEditModal ? handleUpdateMatch : handleCreateMatch }}
      >
        <div className="grid gap-4 sm:grid-cols-[1fr,8rem]">
          <div>
            <label className={labelCls}>Round</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                ...ROUND_PRESETS,
                ...(ROUND_PRESETS.some(p => p.round === formData.round) || !formData.round
                  ? []
                  : [{ round: formData.round, round_number: formData.round_number }]),
              ].map(p => (
                <ChoiceButton
                  key={p.round}
                  active={formData.round === p.round}
                  onClick={() => setFormData({ ...formData, round: p.round, round_number: p.round_number })}
                >
                  {p.round}
                </ChoiceButton>
              ))}
            </div>
          </div>
          <div>
            <label className={labelCls} htmlFor="match-no">Match no.</label>
            <input
              id="match-no"
              type="number"
              min={1}
              value={formData.match_number || ''}
              onChange={e => setFormData({ ...formData, match_number: parseInt(e.target.value) || 0 })}
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {(['team1', 'team2'] as const).map((key, i) => (
            <div key={key}>
              <label className={labelCls} htmlFor={`sel-${key}`}>Team {i + 1}</label>
              {teams.length > 0 ? (
                <select
                  id={`sel-${key}`}
                  value={formData[key]}
                  onChange={e => setFormData({ ...formData, [key]: e.target.value })}
                  className={inputCls}
                >
                  <option value="">Select team {i + 1}</option>
                  {teams.map((team, idx) => {
                    const name = teamName(team, idx)
                    return (
                      <option key={`${name}-${idx}`} value={name} disabled={name === formData[i === 0 ? 'team2' : 'team1']}>
                        {name}
                      </option>
                    )
                  })}
                </select>
              ) : teamsLoading ? (
                <div className={cn(inputCls, 'flex items-center gap-2 text-muted-dark')}>
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading teams…
                </div>
              ) : (
                <input
                  id={`sel-${key}`}
                  type="text"
                  value={formData[key]}
                  onChange={e => setFormData({ ...formData, [key]: e.target.value })}
                  placeholder={`Team ${i + 1} name`}
                  className={inputCls}
                />
              )}
            </div>
          ))}
        </div>

        <div>
          <label className={labelCls} htmlFor="sched-time">Scheduled start <span className="font-normal text-muted-dark">(optional)</span></label>
          <input
            id="sched-time"
            type="datetime-local"
            value={formData.scheduled_start_time || ''}
            onChange={e => setFormData({ ...formData, scheduled_start_time: e.target.value })}
            className={inputCls}
          />
        </div>

        {formData.team1 && formData.team2 && (
          <div className="rounded-xl bg-ink p-4 text-center text-white">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gold">
              {formData.round} · Match {formData.match_number || '—'}
            </p>
            <p className="mt-1 font-display text-2xl leading-tight">
              {formData.team1} <span className="mx-2 text-base text-flame-light">vs</span> {formData.team2}
            </p>
          </div>
        )}
      </Modal>

      {/* Start match (toss + scorecard) */}
      <Modal
        open={showStartMatchModal && !!editingMatch}
        onClose={() => setShowStartMatchModal(false)}
        icon={Play}
        accent="flame"
        title="Start match"
        subtitle={editingMatch ? `${editingMatch.team1} vs ${editingMatch.team2}` : ''}
        primary={{ label: 'Start match', onClick: handleStartMatch }}
      >
        {editingMatch && (
          <>
            <div>
              <label className={labelCls}>Toss won by</label>
              <div className="grid grid-cols-2 gap-2">
                {[editingMatch.team1, editingMatch.team2].map(t => (
                  <ChoiceButton key={t} active={startMatchForm.toss_winner === t} onClick={() => setStartMatchForm({ ...startMatchForm, toss_winner: t })}>
                    {t}
                  </ChoiceButton>
                ))}
              </div>
            </div>
            <div>
              <label className={labelCls}>Chose to</label>
              <div className="grid grid-cols-2 gap-2">
                {(['bat', 'bowl'] as const).map(c => (
                  <ChoiceButton key={c} active={startMatchForm.toss_choice === c} onClick={() => setStartMatchForm({ ...startMatchForm, toss_choice: c })}>
                    {c === 'bat' ? 'Bat first' : 'Bowl first'}
                  </ChoiceButton>
                ))}
              </div>
            </div>
            <div>
              <label className={labelCls} htmlFor="start-url">Scorecard link</label>
              <input
                id="start-url"
                type="url"
                inputMode="url"
                value={startMatchForm.match_score_url}
                onChange={e => setStartMatchForm({ ...startMatchForm, match_score_url: e.target.value })}
                placeholder="https://cricheroes.com/…"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="start-time">Actual start time</label>
              <input
                id="start-time"
                type="datetime-local"
                value={startMatchForm.actual_start_time}
                onChange={e => setStartMatchForm({ ...startMatchForm, actual_start_time: e.target.value })}
                className={inputCls}
              />
            </div>
          </>
        )}
      </Modal>

      {/* 1st / 2nd innings */}
      {([
        {
          open: showFirstInningsModal,
          close: () => setShowFirstInningsModal(false),
          title: '1st innings score',
          form: firstInningsForm,
          set: setFirstInningsForm,
          save: handleRecordFirstInnings,
        },
        {
          open: showSecondInningsModal,
          close: () => setShowSecondInningsModal(false),
          title: '2nd innings score',
          form: secondInningsForm,
          set: setSecondInningsForm,
          save: handleRecordSecondInnings,
        },
      ] as const).map(cfg => (
        <Modal
          key={cfg.title}
          open={cfg.open && !!editingMatch}
          onClose={cfg.close}
          icon={BarChart3}
          title={cfg.title}
          subtitle={editingMatch ? `${editingMatch.team1} vs ${editingMatch.team2}` : ''}
          primary={{ label: 'Save score', onClick: cfg.save }}
        >
          {editingMatch && (
            <>
              <div>
                <label className={labelCls}>Batting team</label>
                <div className="grid grid-cols-2 gap-2">
                  {[editingMatch.team1, editingMatch.team2].map(t => (
                    <ChoiceButton key={t} active={cfg.form.batting_team === t} onClick={() => cfg.set({ ...cfg.form, batting_team: t })}>
                      {t}
                    </ChoiceButton>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Runs</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={999}
                    value={cfg.form.runs || ''}
                    onChange={e => cfg.set({ ...cfg.form, runs: parseInt(e.target.value) || 0 })}
                    className={cn(inputCls, 'font-display text-2xl')}
                  />
                </div>
                <div>
                  <label className={labelCls}>Wickets</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={10}
                    value={cfg.form.wickets}
                    onChange={e => cfg.set({ ...cfg.form, wickets: Math.min(10, parseInt(e.target.value) || 0) })}
                    className={cn(inputCls, 'font-display text-2xl')}
                  />
                </div>
              </div>
              <p className="rounded-xl bg-surface px-4 py-3 text-center font-display text-3xl text-ink tabular-nums">
                {cfg.form.runs || 0}/{cfg.form.wickets || 0}
              </p>
            </>
          )}
        </Modal>
      ))}

      {/* Finish match */}
      <Modal
        open={showFinishMatchModal && !!editingMatch}
        onClose={() => setShowFinishMatchModal(false)}
        icon={Flag}
        accent="pitch"
        title="Finish match"
        subtitle={editingMatch ? `${editingMatch.team1} vs ${editingMatch.team2}` : ''}
        primary={{ label: 'Finish match', onClick: handleFinishMatch }}
      >
        {editingMatch && (
          <>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-ink p-4 text-white">
              {[
                { t: editingMatch.team1, s: score(editingMatch.team1_first_innings_runs, editingMatch.team1_first_innings_wickets) },
                { t: editingMatch.team2, s: score(editingMatch.team2_first_innings_runs, editingMatch.team2_first_innings_wickets) },
              ].map((x, i) => (
                <div key={x.t} className={i === 1 ? 'text-right' : ''}>
                  <p className="truncate text-xs text-white/60">{x.t}</p>
                  <p className="font-display text-3xl leading-none tabular-nums">{x.s || '—'}</p>
                </div>
              ))}
            </div>
            <div>
              <label className={labelCls}>Winner</label>
              <div className="grid grid-cols-2 gap-2">
                {[editingMatch.team1, editingMatch.team2].map(t => (
                  <ChoiceButton key={t} active={finishMatchForm.winner === t} onClick={() => setFinishMatchForm({ ...finishMatchForm, winner: t })}>
                    {t}
                  </ChoiceButton>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-[1fr,8rem] gap-4">
              <div>
                <label className={labelCls}>Won by</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['runs', 'wickets'] as const).map(mt => (
                    <ChoiceButton key={mt} active={finishMatchForm.margin_type === mt} onClick={() => setFinishMatchForm({ ...finishMatchForm, margin_type: mt })}>
                      {mt === 'runs' ? 'Runs' : 'Wickets'}
                    </ChoiceButton>
                  ))}
                </div>
              </div>
              <div>
                <label className={labelCls}>Margin</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={finishMatchForm.margin_type === 'wickets' ? 10 : 999}
                  value={finishMatchForm.margin || ''}
                  onChange={e => setFinishMatchForm({ ...finishMatchForm, margin: parseInt(e.target.value) || 0 })}
                  className={cn(inputCls, 'font-display text-2xl')}
                />
              </div>
            </div>
            <div>
              <label className={labelCls} htmlFor="end-time">Match end time</label>
              <input
                id="end-time"
                type="datetime-local"
                value={finishMatchForm.match_end_time}
                onChange={e => setFinishMatchForm({ ...finishMatchForm, match_end_time: e.target.value })}
                className={inputCls}
              />
            </div>
            {finishMatchForm.winner && finishMatchForm.margin > 0 && (
              <p className="flex items-center gap-2 rounded-xl bg-pitch/10 px-4 py-3 text-sm font-semibold text-pitch-dark">
                <Trophy className="h-4 w-4" /> {finishMatchForm.winner} won by {finishMatchForm.margin} {finishMatchForm.margin_type}
              </p>
            )}
          </>
        )}
      </Modal>

      {/* --- Corrections (from the "More" menu) --- */}

      {/* Toss */}
      <Modal
        open={showTossModal && !!editingMatch}
        onClose={() => setShowTossModal(false)}
        icon={Coins}
        title="Toss"
        subtitle={editingMatch ? `${editingMatch.team1} vs ${editingMatch.team2}` : ''}
        primary={{ label: 'Save toss', onClick: () => editingMatch && handleUpdateToss(editingMatch.id) }}
      >
        {editingMatch && (
          <>
            <div>
              <label className={labelCls}>Toss won by</label>
              <div className="grid grid-cols-2 gap-2">
                {[editingMatch.team1, editingMatch.team2].map(t => (
                  <ChoiceButton key={t} active={tossForm.toss_winner === t} onClick={() => setTossForm({ ...tossForm, toss_winner: t })}>
                    {t}
                  </ChoiceButton>
                ))}
              </div>
            </div>
            <div>
              <label className={labelCls}>Chose to</label>
              <div className="grid grid-cols-2 gap-2">
                {(['bat', 'bowl'] as const).map(c => (
                  <ChoiceButton key={c} active={tossForm.toss_choice === c} onClick={() => setTossForm({ ...tossForm, toss_choice: c })}>
                    {c === 'bat' ? 'Bat first' : 'Bowl first'}
                  </ChoiceButton>
                ))}
              </div>
            </div>
          </>
        )}
      </Modal>

      {/* Scores */}
      <Modal
        open={showScoresModal && !!editingMatch}
        onClose={() => setShowScoresModal(false)}
        icon={BarChart3}
        title="Scores"
        subtitle="Correct the innings totals"
        primary={{ label: 'Save scores', onClick: () => editingMatch && handleUpdateScores(editingMatch.id) }}
      >
        {editingMatch &&
          ([
            { name: editingMatch.team1, r: 'team1_runs', w: 'team1_wickets' },
            { name: editingMatch.team2, r: 'team2_runs', w: 'team2_wickets' },
          ] as const).map(row => (
            <div key={row.r}>
              <p className={labelCls}>{row.name}</p>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={999}
                  placeholder="Runs"
                  aria-label={`${row.name} runs`}
                  value={scoresForm[row.r]}
                  onChange={e => setScoresForm({ ...scoresForm, [row.r]: e.target.value })}
                  className={inputCls}
                />
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={10}
                  placeholder="Wickets"
                  aria-label={`${row.name} wickets`}
                  value={scoresForm[row.w]}
                  onChange={e => setScoresForm({ ...scoresForm, [row.w]: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
          ))}
      </Modal>

      {/* Scorecard link */}
      <Modal
        open={showScoreUrlModal && !!editingMatch}
        onClose={() => setShowScoreUrlModal(false)}
        icon={LinkIcon}
        title="Scorecard link"
        subtitle="Shown as 'Live / Full scorecard' on the Fixtures page"
        primary={{ label: 'Save link', onClick: () => editingMatch && handleUpdateScoreUrl(editingMatch.id) }}
      >
        <div>
          <label className={labelCls} htmlFor="url-only">Link</label>
          <input
            id="url-only"
            type="url"
            inputMode="url"
            value={scoreUrlForm.match_score_url}
            onChange={e => setScoreUrlForm({ match_score_url: e.target.value })}
            placeholder="https://…"
            className={inputCls}
          />
        </div>
      </Modal>

      {/* Timing */}
      <Modal
        open={showTimingModal && !!editingMatch}
        onClose={() => setShowTimingModal(false)}
        icon={Clock}
        title="Timing"
        subtitle="Scheduled, actual start and end times"
        primary={{ label: 'Save timing', onClick: () => editingMatch && handleUpdateTiming(editingMatch.id) }}
      >
        {([
          { key: 'scheduled_start_time', label: 'Scheduled start' },
          { key: 'actual_start_time', label: 'Actual start' },
          { key: 'match_end_time', label: 'Match end' },
        ] as const).map(f => (
          <div key={f.key}>
            <label className={labelCls} htmlFor={`t-${f.key}`}>{f.label}</label>
            <input
              id={`t-${f.key}`}
              type="datetime-local"
              value={timingForm[f.key] ? timingForm[f.key].slice(0, 16) : ''}
              onChange={e => setTimingForm({ ...timingForm, [f.key]: e.target.value })}
              className={inputCls}
            />
          </div>
        ))}
      </Modal>

      {/* Result */}
      <Modal
        open={showResultModal && !!editingMatch}
        onClose={() => setShowResultModal(false)}
        icon={Trophy}
        accent="pitch"
        title="Result"
        subtitle={editingMatch ? `${editingMatch.team1} vs ${editingMatch.team2}` : ''}
        primary={{ label: 'Save result', onClick: () => editingMatch && handleSetResult(editingMatch.id) }}
      >
        {editingMatch && (
          <>
            <div>
              <label className={labelCls}>Winner</label>
              <div className="grid grid-cols-2 gap-2">
                {[editingMatch.team1, editingMatch.team2].map(t => (
                  <ChoiceButton key={t} active={resultForm.winner === t} onClick={() => setResultForm({ ...resultForm, winner: t })}>
                    {t}
                  </ChoiceButton>
                ))}
              </div>
            </div>
            <div>
              <label className={labelCls}>How they won</label>
              <div className="grid grid-cols-2 gap-2">
                <ChoiceButton
                  active={resultForm.wonByBattingFirst}
                  onClick={() => setResultForm({ ...resultForm, wonByBattingFirst: true, marginType: 'runs' })}
                >
                  Batting first (runs)
                </ChoiceButton>
                <ChoiceButton
                  active={!resultForm.wonByBattingFirst}
                  onClick={() => setResultForm({ ...resultForm, wonByBattingFirst: false, marginType: 'wickets' })}
                >
                  Chasing (wickets)
                </ChoiceButton>
              </div>
            </div>
            <div>
              <label className={labelCls}>{resultForm.wonByBattingFirst ? 'Runs difference' : 'Wickets remaining'}</label>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={resultForm.wonByBattingFirst ? 999 : 10}
                value={resultForm.margin || ''}
                onChange={e => setResultForm({ ...resultForm, margin: Math.max(0, parseInt(e.target.value) || 0) })}
                className={cn(inputCls, 'font-display text-2xl')}
              />
            </div>
            {resultForm.winner && resultForm.margin > 0 && (
              <p className="flex items-center gap-2 rounded-xl bg-pitch/10 px-4 py-3 text-sm font-semibold text-pitch-dark">
                <Trophy className="h-4 w-4" /> {resultForm.winner} won by {resultForm.margin} {resultForm.marginType}
              </p>
            )}
          </>
        )}
      </Modal>
    </div>
  )
}

/* ==================================================================== */
/* Shared modal + choice button                                          */
/* ==================================================================== */

type IconType = typeof Plus

interface ModalProps {
  open: boolean
  onClose: () => void
  icon: IconType
  title: string
  subtitle?: string
  accent?: 'gold' | 'flame' | 'pitch'
  primary: { label: string; onClick: () => unknown }
  children: ReactNode
}

const Modal = ({ open, onClose, icon: Icon, title, subtitle, accent = 'gold', primary, children }: ModalProps) => {
  const [busy, setBusy] = useState(false)
  const run = async () => {
    setBusy(true)
    try {
      await primary.onClick()
    } finally {
      setBusy(false)
    }
  }
  const tone = {
    gold: { icon: 'bg-gold text-ink-900', btn: 'btn-gold' },
    flame: { icon: 'bg-flame text-white', btn: 'btn bg-flame text-white hover:bg-flame-dark' },
    pitch: { icon: 'bg-pitch text-white', btn: 'btn bg-pitch text-white hover:bg-pitch-dark' },
  }[accent]

  return (
    <Portal>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-ink-950/80 backdrop-blur-sm"
            onClick={onClose}
          >
            <div className="flex min-h-full items-end justify-center p-0 sm:items-center sm:p-4">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 24 }}
                transition={{ duration: 0.2 }}
                className="w-full max-w-lg rounded-t-3xl bg-white text-ink shadow-2xl sm:rounded-3xl"
                onClick={e => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label={title}
              >
                <div className="flex items-start gap-3 border-b border-surface-line px-5 py-4 sm:px-6">
                  <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', tone.icon)}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-2xl leading-tight text-ink">{title}</h2>
                    {subtitle && <p className="truncate text-sm text-muted-dark">{subtitle}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="-mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-dark hover:bg-surface hover:text-ink"
                    aria-label="Close"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="space-y-5 px-5 py-5 sm:px-6">{children}</div>

                <div className="flex gap-3 border-t border-surface-line px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
                  <button type="button" onClick={onClose} className="btn flex-1 border-2 border-surface-line text-ink hover:border-ink">
                    Cancel
                  </button>
                  <button type="button" onClick={run} disabled={busy} className={cn(tone.btn, 'flex-1')}>
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                    {primary.label}
                  </button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Portal>
  )
}

const ChoiceButton = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={cn(
      'min-h-[2.75rem] truncate rounded-xl border-2 px-3 py-2 text-sm font-semibold transition-colors',
      active ? 'border-ink bg-ink text-white' : 'border-surface-line bg-white text-ink hover:border-ink/40'
    )}
  >
    {children}
  </button>
)

export default ScheduleManager
