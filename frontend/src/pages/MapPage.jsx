import L from 'leaflet'
import { useState } from 'react'
import { Link } from 'react-router'
import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'
import PageHeader from '../components/PageHeader'
import PriorityBadge from '../components/PriorityBadge'
import ReportsMap from '../components/ReportsMap'
import { studyRegion } from '../config/region'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useReports } from '../hooks/useReports'
import {
  analysisLabels,
  analysisState,
  countLabel,
  displayId,
  reportTitle,
  shortAddress,
} from '../utils/formatters'

const priorityStyles = { Alta: 'high', Média: 'medium', Baixa: 'low' }
const regionBounds = L.latLngBounds(studyRegion.bounds)

export default function MapPage() {
  const { reports, loading, error, reload } = useReports()
  const [focus, setFocus] = useState(null)
  useDocumentTitle('Mapa')
  const outside = reports.filter(
    (report) =>
      !regionBounds.contains([
        report.location.latitude,
        report.location.longitude,
      ]),
  ).length

  return (
    <>
      <PageHeader
        context={
          loading
            ? null
            : countLabel(reports.length, 'relato', 'relatos') +
              ' em ' +
              studyRegion.municipalities.length +
              ' municípios'
        }
        title="Mapa de ocorrências"
        description={
          'Veja onde estão os problemas relatados ' +
          studyRegion.inName +
          '. As cores indicam a prioridade sugerida pela análise automática.'
        }
      />
      <div className="map-layout">
        <section className="card map-card" aria-labelledby="mapa-regiao">
          <div className="map-topline">
            <Icon name="pin" size={20} />
            <div>
              <strong id="mapa-regiao">{studyRegion.name}</strong>
              <span>
                {loading
                  ? 'Carregando relatos…'
                  : reports.length === 1
                    ? '1 relato no mapa.'
                    : reports.length + ' relatos no mapa.'}
                {outside > 0 && ' ' + outside + ' fora da região de estudo.'}
              </span>
            </div>
          </div>
          <ReportsMap reports={reports} focus={focus} />
          <div className="map-legend">
            <strong>Prioridades</strong>
            <PriorityBadge priority="Alta" />
            <PriorityBadge priority="Média" />
            <PriorityBadge priority="Baixa" />
            <PriorityBadge />
          </div>
        </section>
        <aside
          className="card map-reports feature-card"
          aria-labelledby="mapa-lista"
        >
          <h2 id="mapa-lista">Relatos registrados</h2>
          {error ? (
            <EmptyState
              icon="info"
              title="Não foi possível carregar os relatos"
              description={error}
            >
              <button
                className="button secondary"
                type="button"
                onClick={reload}
              >
                Tentar novamente
              </button>
            </EmptyState>
          ) : (
            <>
              <p>
                {reports.length
                  ? 'Selecione um relato para localizá-lo no mapa.'
                  : loading
                    ? 'Carregando relatos…'
                    : 'Nenhum relato registrado ainda.'}
              </p>
              <ul className="map-report-list">
                {reports.map((report) => (
                  <li
                    key={report.id}
                    className={
                      'map-report priority-stripe ' +
                      (priorityStyles[report.analysis?.priority] || 'pending')
                    }
                  >
                    <span>{displayId(report)}</span>
                    <strong>{reportTitle(report)}</strong>
                    <small>{shortAddress(report.location)}</small>
                    <PriorityBadge
                      priority={report.analysis?.priority}
                      pendingLabel={analysisLabels[analysisState(report)]}
                    />
                    <div className="map-report-actions">
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => setFocus({ id: report.id, at: Date.now() })}
                      >
                        <Icon name="pin" size={16} />
                        Localizar no mapa
                      </button>
                      <Link className="text-link" to={'/relatos/' + report.id}>
                        Ver relato
                        <Icon name="arrow" size={16} />
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </aside>
      </div>
    </>
  )
}
