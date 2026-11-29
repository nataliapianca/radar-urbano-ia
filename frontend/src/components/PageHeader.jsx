// `context` é uma linha curta com dados da tela (ex.: "3 relatos · 1 aguardando análise").
export default function PageHeader({ title, context, description, children }) {
  return (
    <header className="page-header">
      <div>
        <div className="page-title-row">
          <h1>{title}</h1>
          {context && <span className="page-context">{context}</span>}
        </div>
        {description && <p className="page-description">{description}</p>}
      </div>
      {children && <div className="page-actions">{children}</div>}
    </header>
  )
}
