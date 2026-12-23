import { useEffect, useMemo, useState } from 'react'
import { Header } from '../components/Header'
import dayjs from 'dayjs'
import { getReports, resolveReport } from '@/services/service'
import { Flag, CheckCircle2, Clock, ShieldAlert } from 'lucide-react'

// Reports come back either with raw ids or populated product/user objects
// depending on how the backend `.populate()`s them — handle both so this
// page doesn't break either way.
function getProductLabel(report) {
  const p = report.productId
  if (p && typeof p === 'object') return p.name || p._id
  return p || 'Unknown product'
}

function getReporterLabel(report) {
  const u = report.userId
  if (u && typeof u === 'object') {
    const name = [u.firstName, u.lastName].filter(Boolean).join(' ')
    return name || u.email || u._id
  }
  return u || 'Unknown user'
}

function ReportCard({ report, onResolve, resolving }) {
  return (
    <article className={'rounded-[1.75rem] border bg-white p-6 shadow-[0_10px_30px_rgba(71,57,35,0.04)] ' + (report.isHandled ? 'border-stone-200' : 'border-[#ead4ca]')}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={'flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] ' + (report.isHandled ? 'text-[#426054]' : 'text-[#a4472f]')}>
            <Flag size={12} />
            {report.reason}
          </p>
          <h3 className="mt-2 font-display text-2xl text-[#16352c]">{getProductLabel(report)}</h3>
          <p className="mt-1 text-sm text-stone-500">Reported by {getReporterLabel(report)}</p>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-stone-400">
          <Clock size={13} />
          {report.createdAt ? dayjs(report.createdAt).format('MMM D, YYYY · h:mm A') : '—'}
        </div>
      </div>

      {report.details && (
        <p className="mt-4 rounded-2xl bg-[#f9f6f0] px-4 py-3 text-sm leading-6 text-stone-600">
          {report.details}
        </p>
      )}

      {!report.isHandled && (
        <div className="mt-5 flex justify-end border-t border-stone-100 pt-5">
          <button
            onClick={() => onResolve(report._id)}
            disabled={resolving}
            className="flex items-center gap-2 rounded-full bg-[#16352c] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#24483c] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <CheckCircle2 size={15} />
            {resolving ? 'Resolving...' : 'Mark as handled'}
          </button>
        </div>
      )}
    </article>
  )
}

const ReportsPage = () => {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [resolvingId, setResolvingId] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const response = await getReports()
        setReports(Array.isArray(response?.data) ? response.data : [])
      } catch (err) {
        console.error('Failed to fetch reports:', err)
        setError(err?.message || 'Failed to load reports')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const pendingReports = useMemo(() => reports.filter((r) => !r.isHandled), [reports])
  const handledReports = useMemo(() => reports.filter((r) => r.isHandled), [reports])

  async function handleResolve(reportId) {
    try {
      setResolvingId(reportId)
      await resolveReport(reportId)
      // Optimistically flip it locally instead of refetching everything.
      setReports((prev) =>
        prev.map((r) => (r._id === reportId ? { ...r, isHandled: true } : r))
      )
    } catch (err) {
      console.error('Failed to resolve report:', err)
      setError(err?.message || 'Failed to resolve report')
    } finally {
      setResolvingId(null)
    }
  }

  return (
    <div className="market-page min-h-screen">
      <Header cart={{ quantity: 0 }} />
      <main className="px-4 pt-10 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27035]">Market Hall operations</p>
          <h1 className="mt-2 font-display text-4xl leading-none text-[#16352c] sm:text-5xl">Reports needing care.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-stone-500">
            Review buyer reports and keep a clear record once each concern is handled.
          </p>

          {error && (
            <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="mt-8 rounded-[1.75rem] border border-stone-200 bg-white p-8 text-center text-stone-500 shadow-sm">
              Loading reports...
            </div>
          ) : (
            <div className="mt-8 space-y-12">
              <section>
                <div className="mb-4 flex items-center gap-2">
                  <h2 className="font-display text-2xl text-[#16352c]">Pending</h2>
                  <span className="rounded-full bg-[#f7ddd4] px-2.5 py-0.5 text-xs font-bold text-[#9a3f28]">
                    {pendingReports.length}
                  </span>
                </div>

                {pendingReports.length === 0 ? (
                  <div className="rounded-[1.75rem] border border-dashed border-[#d8cec0] bg-[#f7f3ec] px-6 py-12 text-center">
                    <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#dce7d7] text-[#315443]">
                      <ShieldAlert className="h-5 w-5" />
                    </span>
                    <p className="mt-3 text-sm text-stone-500">No pending reports right now.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingReports.map((report) => (
                      <ReportCard
                        key={report._id}
                        report={report}
                        onResolve={handleResolve}
                        resolving={resolvingId === report._id}
                      />
                    ))}
                  </div>
                )}
              </section>

              <section>
                <div className="mb-4 flex items-center gap-2">
                  <h2 className="font-display text-2xl text-[#16352c]">Handled</h2>
                  <span className="rounded-full bg-[#dce7d7] px-2.5 py-0.5 text-xs font-bold text-[#315443]">
                    {handledReports.length}
                  </span>
                </div>

                {handledReports.length === 0 ? (
                  <div className="rounded-[1.75rem] border border-dashed border-[#d8cec0] bg-[#f7f3ec] px-6 py-12 text-center text-sm text-stone-500">
                    No reports have been resolved yet.
                  </div>
                ) : (
                  <div className="space-y-4 opacity-75">
                    {handledReports.map((report) => (
                      <ReportCard
                        key={report._id}
                        report={report}
                        onResolve={handleResolve}
                        resolving={false}
                      />
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default ReportsPage
