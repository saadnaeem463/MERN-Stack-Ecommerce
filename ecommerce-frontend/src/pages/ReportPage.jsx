import { useEffect, useMemo, useState } from 'react'
import { Header } from '../components/Header'
import dayjs from 'dayjs'
import { getReports, resolveReport } from '@/services/service'
import { Flag, CheckCircle2, Clock } from 'lucide-react'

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
    <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
              <Flag size={12} />
              {report.reason}
            </span>
          </div>
          <div className="mt-2 text-base font-semibold text-gray-900">
            {getProductLabel(report)}
          </div>
          <div className="mt-0.5 text-sm text-gray-500">
            Reported by {getReporterLabel(report)}
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Clock size={13} />
          {report.createdAt ? dayjs(report.createdAt).format('MMM D, YYYY · h:mm A') : '—'}
        </div>
      </div>

      {report.details && (
        <p className="mt-3 rounded-2xl bg-gray-50 p-3 text-sm text-gray-700">
          {report.details}
        </p>
      )}

      {!report.isHandled && (
        <div className="mt-4 flex justify-end">
          <button
            onClick={() => onResolve(report._id)}
            disabled={resolving}
            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-emerald-700 transition-colors disabled:opacity-50"
          >
            <CheckCircle2 size={15} />
            {resolving ? 'Resolving...' : 'Mark as resolved'}
          </button>
        </div>
      )}
    </div>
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
    <>
      <Header cart={{ quantity: 0 }} />
      <div className="mt-24 mb-24 px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-3xl font-bold">Product Reports</div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center text-gray-500 shadow-sm">
            Loading reports...
          </div>
        ) : (
          <div className="space-y-12">
            <section>
              <div className="mb-4 flex items-center gap-2">
                <h2 className="text-xl font-semibold text-gray-900">Pending</h2>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  {pendingReports.length}
                </span>
              </div>

              {pendingReports.length === 0 ? (
                <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center text-gray-500 shadow-sm">
                  No pending reports right now.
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
                <h2 className="text-xl font-semibold text-gray-900">Handled</h2>
                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600">
                  {handledReports.length}
                </span>
              </div>

              {handledReports.length === 0 ? (
                <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center text-gray-500 shadow-sm">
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
    </>
  )
}

export default ReportsPage