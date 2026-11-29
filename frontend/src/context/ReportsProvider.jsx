import { useCallback, useEffect, useMemo, useState } from 'react'
import { createReport, listReports } from '../services/api'
import { ReportsContext } from './ReportsContext'

const POLL_INTERVAL = 3000
const POLL_LIMIT = 20

export default function ReportsProvider({ children }) {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [pollRound, setPollRound] = useState(0)
  const [updatedAt, setUpdatedAt] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    listReports({ signal: controller.signal })
      .then((list) => {
        // A API lista do mais antigo para o mais novo.
        setReports(list.reverse())
        setUpdatedAt(new Date())
        setError('')
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [attempt])

  const reload = useCallback(() => {
    setLoading(true)
    setAttempt((current) => current + 1)
  }, [])

  // Relatos recém-criados são classificados pela IA em segundo plano:
  // consulta a lista a cada 3s até que todos tenham classificação, por no
  // máximo 1 minuto (se a IA falhar, o relato segue sem análise). Um novo
  // relato reinicia a contagem.
  const hasPending = reports.some((report) => !report.analysis)
  useEffect(() => {
    if (!hasPending) return undefined
    let remaining = POLL_LIMIT
    const timer = setInterval(() => {
      remaining -= 1
      if (remaining <= 0) clearInterval(timer)
      listReports()
        .then((list) => {
          setReports(list.reverse())
          setUpdatedAt(new Date())
        })
        .catch(() => {})
    }, POLL_INTERVAL)
    return () => clearInterval(timer)
  }, [hasPending, pollRound])

  const addReport = useCallback(async (data) => {
    const report = await createReport(data)
    setReports((current) => [report, ...current])
    setPollRound((current) => current + 1)
    return report
  }, [])

  const value = useMemo(
    () => ({ reports, loading, error, updatedAt, reload, addReport }),
    [reports, loading, error, updatedAt, reload, addReport],
  )

  return (
    <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>
  )
}
