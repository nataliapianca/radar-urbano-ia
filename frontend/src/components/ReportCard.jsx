import { Link } from 'react-router'
import { categoryIcons } from '../data/categories'
import {
  analysisLabels,
  analysisState,
  formatDate,
  formatRelative,
  reportTitle,
  shortAddress,
} from '../utils/formatters'
import Icon from './Icon'

const priorityStyles = { Alta: 'high', Média: 'medium', Baixa: 'low' }

// O card inteiro leva ao detalhe; a faixa lateral mostra a prioridade.
export default function ReportCard({ report }) {
  const { analysis } = report
  const state = analysisState(report)
  return (
    <Link
      to={'/relatos/' + report.id}
      className={
        'card report-card ' + (priorityStyles[analysis?.priority] || 'pending')
      }
    >
      <p className={'report-category ' + state}>
        <Icon
          name={
            analysis
              ? categoryIcons[analysis.category] || 'list'
              : state === 'late'
                ? 'info'
                : 'clock'
          }
          size={16}
        />
        {analysis
          ? 'Sugestão: ' + analysis.category + ' · prioridade ' + analysis.priority.toLowerCase()
          : analysisLabels[state]}
      </p>
      <h2>{reportTitle(report)}</h2>
      <p className="report-location">
        <Icon name="pin" size={15} />
        {shortAddress(report.location)}
      </p>
      <div className="report-card-bottom">
        <time dateTime={report.createdAt} title={formatDate(report.createdAt)}>
          {formatRelative(report.createdAt)}
        </time>
        <span className="status-label">{report.status}</span>
      </div>
    </Link>
  )
}
