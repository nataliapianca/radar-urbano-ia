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

// A descrição só repete o título quando tem uma única frase.
export function hasMoreThanTitle(report) {
  const rest = report.description.trim().slice(reportTitle(report).length)
  return rest.replace(/^[.!?…\s]+/, '').length > 0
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
