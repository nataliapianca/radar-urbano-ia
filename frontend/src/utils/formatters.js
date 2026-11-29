// A IA costuma classificar em segundos; depois desse prazo sem resultado,
// a análise é tratada como não concluída (o backend não informa a falha).
const ANALYSIS_TIMEOUT_MS = 45000

// 'done' (classificado), 'pending' (em análise) ou 'late' (não concluída).
export function analysisState(report) {
  if (report.analysis) return 'done'
  const age = Date.now() - new Date(report.createdAt).getTime()
  return age > ANALYSIS_TIMEOUT_MS ? 'late' : 'pending'
}

export const analysisLabels = {
  pending: 'Em análise',
  late: 'Análise não concluída',
}

export function countLabel(count, singular, plural) {
  return count + ' ' + (count === 1 ? singular : plural)
}

const relativeFormat = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })
const relativeSteps = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
]

// "há 2 horas", "ontem", "agora mesmo".
export function formatRelative(value) {
  const seconds = (new Date(value).getTime() - Date.now()) / 1000
  for (const [unit, size] of relativeSteps)
    if (Math.abs(seconds) >= size)
      return relativeFormat.format(Math.round(seconds / size), unit)
  return 'agora mesmo'
}

// Bairro e cidade do endereço confirmado, sem rua, CEP e país.
export function shortAddress(location) {
  if (!location.address) return formatCoordinates(location)
  const parts = location.address
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part && part !== 'Brasil' && !/^\d{5}-?\d{3}$/.test(part))
  return parts.slice(-2).join(', ')
}

export function formatDate(value) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}
export function reportTitle(report) {
  const firstSentence = report.description.split(/[.!?]/)[0].trim()
  return firstSentence.length > 95
    ? firstSentence.slice(0, 95) + '…'
    : firstSentence
}

export function displayId(report) {
  return '#' + report.id.slice(0, 8).toUpperCase()
}

// Município da região de estudo citado no endereço confirmado, se houver.
export function municipalityOf(report, municipalities) {
  const address = normalizeSearch(report.location.address || '')
  return (
    municipalities.find((name) =>
      new RegExp('(^|, )' + normalizeSearch(name) + '( - es|,|$)').test(
        address,
      ),
    ) || null
  )
}

export function formatCoordinates(location) {
  if (location.address) return location.address
  return (
    'Lat. ' +
    location.latitude.toFixed(5) +
    ' · Long. ' +
    location.longitude.toFixed(5)
  )
}

export function normalizeSearch(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}
