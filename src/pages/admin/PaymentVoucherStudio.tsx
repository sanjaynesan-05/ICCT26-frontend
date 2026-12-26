import { useEffect, useState } from 'react'
import { Download, Mail, Search, RefreshCw } from 'lucide-react'
import { AdminButton, AdminHeader, useToasts } from '../../components/admin/AdminShell'
import { apiService } from '../../services/api'

type VoucherTeam = {
  team_id: string | number
  team_name: string
  church_name: string
  captain_email?: string | null
  approval_date_available: boolean
  voucher_number?: string | null
}

const getTeams = (response: any): VoucherTeam[] => {
  const list = Array.isArray(response) ? response : response?.teams ?? response?.data ?? []
  return Array.isArray(list) ? list : []
}

const PaymentVoucherStudio = () => {
  const [search, setSearch] = useState('')
  const [teams, setTeams] = useState<VoucherTeam[]>([])
  const [selectedId, setSelectedId] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [approvalDate, setApprovalDate] = useState('')
  const [busy, setBusy] = useState<'generate' | 'send' | null>(null)
  const [voucherNumber, setVoucherNumber] = useState('')
  const { notify, toasts } = useToasts()
  const selected = teams.find((team) => String(team.team_id) === selectedId)

  const loadTeams = async (query = search) => {
    setLoading(true)
    setError('')
    try {
      const next = getTeams(await apiService.getPaymentVoucherTeams(query.trim()))
      setTeams(next)
      setLoaded(true)
      if (!next.some((team) => String(team.team_id) === selectedId)) setSelectedId('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load confirmed teams.')
      setTeams([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void loadTeams('') }, [])

  const requireDate = Boolean(selected && !selected.approval_date_available)
  const requestDate = requireDate ? approvalDate : undefined
  const dateIsValid = !requireDate || Boolean(approvalDate)

  const generate = async () => {
    if (!selected || !dateIsValid) return
    setBusy('generate')
    setError('')
    try {
      const response = await apiService.generatePaymentVoucher(String(selected.team_id), requestDate)
      const blob = await response.blob()
      const disposition = response.headers.get('Content-Disposition') || ''
      const encoded = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1]
      const plain = disposition.match(/filename="?([^";]+)"?/i)?.[1]
      const filename = encoded ? decodeURIComponent(encoded) : plain || 'payment-voucher.pdf'
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      const returnedNumber = response.headers.get('X-Voucher-Number') || ''
      setVoucherNumber(returnedNumber)
      notify('success', returnedNumber ? `Voucher downloaded. Voucher number: ${returnedNumber}` : 'Voucher downloaded successfully.')
      void loadTeams()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not generate the voucher PDF.'
      setError(message)
      notify('error', message)
    } finally { setBusy(null) }
  }

  const send = async () => {
    if (!selected || !dateIsValid) return
    setBusy('send')
    setError('')
    try {
      const result = await apiService.sendPaymentVoucher(String(selected.team_id), requestDate)
      const number = result?.voucher_number || result?.data?.voucher_number
      if (number) setVoucherNumber(String(number))
      notify('success', result?.message || `Voucher sent to ${selected.captain_email}.`)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not send the voucher.'
      setError(message)
      notify('error', message)
    } finally { setBusy(null) }
  }

  return (
    <div className="min-h-screen bg-ink-900 text-white">
      <AdminHeader title="Payment Voucher Studio" subtitle="Generate and send vouchers for confirmed teams" backTo="/admin/dashboard" />
      <main className="page-container max-w-5xl py-8">
        {toasts}
        <div className="mb-6 rounded-2xl border border-gold/30 bg-gold/10 p-4 text-sm text-white/85">
          Only confirmed teams are eligible for payment vouchers. Voucher numbers are assigned and retained by the backend across repeat generations.
        </div>
        <section className="rounded-2xl border border-white/10 bg-ink-800 p-5 shadow-card-dark sm:p-7">
          <label htmlFor="voucher-search" className="mb-2 block text-sm font-semibold">Search confirmed teams</label>
          <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); void loadTeams() }}>
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <input id="voucher-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Team, church, captain email or ID" className="w-full rounded-xl border border-white/15 bg-ink-900 py-3 pl-10 pr-3 text-sm outline-none focus:border-gold" />
            </div>
            <AdminButton type="submit" disabled={loading} tone="gold"><Search className="h-4 w-4" /> Search</AdminButton>
          </form>
          <div className="mt-4" aria-live="polite">
            {loading ? <p className="flex items-center gap-2 py-4 text-sm text-white/65"><RefreshCw className="h-4 w-4 animate-spin" /> Loading confirmed teams…</p> : null}
            {!loading && error && !teams.length ? <p role="alert" className="py-4 text-sm text-flame-light">{error}</p> : null}
            {!loading && loaded && !teams.length && !error ? <p className="py-4 text-sm text-white/60">No confirmed teams found. Try another search.</p> : null}
            {!loading && teams.length > 0 && (
              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead className="bg-white/5 text-xs uppercase tracking-wide text-white/55"><tr><th className="px-4 py-3">Team ID</th><th className="px-4 py-3">Team</th><th className="px-4 py-3">Church</th><th className="px-4 py-3">Captain email</th><th className="px-4 py-3">Approval date</th><th className="px-4 py-3">Voucher number</th><th className="px-4 py-3">Select</th></tr></thead>
                  <tbody>{teams.map((team) => <tr key={team.team_id} className={`border-t border-white/10 ${selectedId === String(team.team_id) ? 'bg-gold/10' : ''}`}>
                    <td className="px-4 py-3 text-white/65">{team.team_id}</td><td className="px-4 py-3 font-semibold">{team.team_name}</td><td className="px-4 py-3">{team.church_name || '—'}</td><td className="px-4 py-3">{team.captain_email || <span className="text-flame-light">No email</span>}</td><td className="px-4 py-3">{team.approval_date_available ? 'Available' : 'Required'}</td><td className="px-4 py-3">{team.voucher_number || 'Not generated'}</td><td className="px-4 py-3"><button type="button" onClick={() => { setSelectedId(String(team.team_id)); setApprovalDate(''); setVoucherNumber(team.voucher_number || '') }} className="rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold hover:border-gold hover:text-gold">{selectedId === String(team.team_id) ? 'Selected' : 'Select'}</button></td>
                  </tr>)}</tbody>
                </table>
              </div>
            )}
          </div>
        </section>
        {selected && <section className="mt-5 rounded-2xl border border-white/10 bg-ink-800 p-5 sm:p-7">
          <h2 className="text-xl font-bold">{selected.team_name}</h2><p className="mt-1 text-sm text-white/60">{selected.church_name} · Team {selected.team_id}</p>
          <p className="mt-4 text-sm">Captain email: <span className="font-semibold">{selected.captain_email || 'No email on file'}</span></p>
          {requireDate && <div className="mt-5 max-w-sm"><label htmlFor="approval-date" className="mb-2 block text-sm font-semibold">Original approval date <span className="text-flame-light">Required</span></label><input id="approval-date" type="date" value={approvalDate} onChange={(event) => setApprovalDate(event.target.value)} className="w-full rounded-xl border border-white/15 bg-ink-900 px-3 py-2.5 text-white [color-scheme:dark]"/><p className="mt-2 text-xs text-white/55">Enter the original date the team was approved.</p></div>}
          {(voucherNumber || selected.voucher_number) && <p className="mt-4 text-sm text-gold">Voucher number: <strong>{voucherNumber || selected.voucher_number}</strong></p>}
          {error && <p role="alert" className="mt-4 text-sm text-flame-light">{error}</p>}
          <div className="mt-6 flex flex-wrap gap-3"><AdminButton tone="gold" disabled={Boolean(busy) || !dateIsValid} onClick={() => void generate()}><Download className="h-4 w-4" />{busy === 'generate' ? 'Generating…' : 'Generate / Download PDF'}</AdminButton><AdminButton tone="success" disabled={Boolean(busy) || !dateIsValid} onClick={() => void send()}><Mail className="h-4 w-4" />{busy === 'send' ? 'Sending…' : 'Send to Captain'}</AdminButton></div>
        </section>}
      </main>
    </div>
  )
}

export default PaymentVoucherStudio
