import { Link } from 'react-router'
import EmptyState from '../components/EmptyState'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function NotFoundPage() {
  useDocumentTitle('Página não encontrada')
  return (
    <section className="card">
      <EmptyState
        icon="map"
        title="Página não encontrada"
        description="Use a navegação para registrar um relato ou consultar as ocorrências registradas."
      >
        <Link className="button primary" to="/">
          Ir para o registro de relatos
        </Link>
      </EmptyState>
    </section>
  )
}
