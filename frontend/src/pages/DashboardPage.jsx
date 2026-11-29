import { Link } from 'react-router'
import Icon from '../components/Icon'
import PageHeader from '../components/PageHeader'
import PriorityBadge from '../components/PriorityBadge'
import { studyRegion } from '../config/region'
import { categories, priorities, statuses } from '../data/categories'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useReports } from '../hooks/useReports'
import { municipalityOf } from '../utils/formatters'

const OTHER_PLACE = 'Endereço não identificado'

function BarChart({ items }) {
  const max = Math.max(1, ...items.map((item) => item.count))
  return (
    <ul className="category-chart">
      {items.map(({ label, count }) => (
        <li key={label}>
          <div>
            <span>{label}</span>
            <strong>{count}</strong>
          </div>
          <div className="chart-track" aria-hidden="true">
            <span style={{ width: (count / max) * 100 + '%' }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function DashboardPage() {
  const { reports, error, updatedAt } = useReports()
  useDocumentTitle('Painel')
  const analyzed = reports.filter((report) => report.analysis)
  const categoryCounts = categories.map((category) => ({
    label: category,
    count: analyzed.filter((report) => report.analysis.category === category)
      .length,
  }))
  const highCount = analyzed.filter(
    (report) => report.analysis.priority === 'Alta',
  ).length
  const represented = categoryCounts.filter((item) => item.count > 0).length

  const byMunicipality = new Map(
    studyRegion.municipalities.map((name) => [name, 0]),
  )
  for (const report of reports) {
    const name = municipalityOf(report, studyRegion.municipalities) || OTHER_PLACE
    byMunicipality.set(name, (byMunicipality.get(name) || 0) + 1)
  }
  const municipalityCounts = [...byMunicipality]
    .filter(([label, count]) => label !== OTHER_PLACE || count > 0)
    .map(([label, count]) => ({ label, count }))

  const statusCounts = statuses.map((status) => ({
    label: status,
    count: reports.filter((report) => report.status === status).length,
  }))

  const statistics = [
    {
      label: 'Relatos registrados',
      value: reports.length,
      stripe: 'stripe-brand',
      hint: 'Total de relatos recebidos',
    },
    {
      label: 'Relatos com prioridade alta',
      value: highCount,
      stripe: 'high',
      hint: 'Entre os relatos classificados',
    },
    {
      label: 'Categorias representadas',
      value: represented + ' / ' + categories.length,
      stripe: 'stripe-accent',
      hint: 'Categorias com ao menos um relato',
    },
  ]

  return (
    <>
      <PageHeader
        context={
          updatedAt &&
          'Atualizado às ' +
            updatedAt.toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit',
            })
        }
        title="Painel de ocorrências"
        description={
          'Indicadores dos relatos registrados ' +
          studyRegion.inName +
          ', por categoria, prioridade, município e situação.'
        }
      />
      {error && (
        <p className="form-alert" role="alert">
          Não foi possível carregar os relatos: {error}
        </p>
      )}
      <div className="statistics-grid">
        {statistics.map((item) => (
          <section
            className={'card statistic-card priority-stripe ' + item.stripe}
            key={item.label}
          >
            <div>
              <p>{item.label}</p>
              <strong>{item.value}</strong>
              <span>{item.hint}</span>
            </div>
          </section>
        ))}
      </div>
      <div className="dashboard-layout">
        <section className="card chart-card">
          <div className="section-heading">
            <div>
              <h2>Relatos por categoria</h2>
              <p>Distribuição dos relatos classificados.</p>
            </div>
          </div>
          <BarChart items={categoryCounts} />
        </section>
        <section className="card chart-card feature-card">
          <div className="section-heading">
            <div>
              <h2>Distribuição de prioridades</h2>
              <p>Relatos já classificados.</p>
            </div>
          </div>
          <div className="priority-totals">
            {priorities.map((priority) => (
              <div key={priority}>
                <PriorityBadge priority={priority} />
                <strong>
                  {
                    analyzed.filter(
                      (report) => report.analysis.priority === priority,
                    ).length
                  }
                </strong>
              </div>
            ))}
          </div>
          <div className="dashboard-note">
            <Icon name="info" size={20} />
            <p>
              {reports.length - analyzed.length}{' '}
              {reports.length - analyzed.length === 1
                ? 'relato aguardando análise.'
                : 'relatos aguardando análise.'}
            </p>
          </div>
          <Link className="text-link" to="/relatos">
            Consultar ocorrências
            <Icon name="arrow" size={17} />
          </Link>
        </section>
      </div>
      <div className="dashboard-layout">
        <section className="card chart-card">
          <div className="section-heading">
            <div>
              <h2>Relatos por município</h2>
              <p>Municípios da região, conforme o endereço confirmado.</p>
            </div>
          </div>
          <BarChart items={municipalityCounts} />
        </section>
        <section className="card chart-card">
          <div className="section-heading">
            <div>
              <h2>Relatos por situação</h2>
              <p>Etapa em que cada relato se encontra.</p>
            </div>
          </div>
          <BarChart items={statusCounts} />
        </section>
      </div>
    </>
  )
}
