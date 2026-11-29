const styles = { Alta: 'high', Média: 'medium', Baixa: 'low' }

// Sem prioridade, `pendingLabel` diz se a análise está em andamento ou não concluída.
export default function PriorityBadge({ priority, pendingLabel = 'Sem análise' }) {
  return (
    <span className={'priority-badge ' + (styles[priority] || 'pending')}>
      <span className="status-dot" />
      {priority ? 'Prioridade ' + priority.toLowerCase() : pendingLabel}
    </span>
  )
}
