import { getSuggestedContacts, officialContactGroups } from '../data/officialContacts'

function ContactLink({ contact }) {
  return (
    <li>
      <strong>{contact.name}: </strong>
      {contact.phones
        ? contact.phones.map((phone, index) => (
            <span key={phone.href}>
              {index > 0 && ' / '}
              <a href={phone.href}>{phone.phone}</a>
            </span>
          ))
        : <a href={contact.href}>{contact.phone}</a>}
      {contact.note && <span> — {contact.note}</span>}
      {contact.link && (
        <span>
          {' '}
          <a href={contact.link} target="_blank" rel="noreferrer">
            {contact.linkLabel}
          </a>
        </span>
      )}
      {contact.source && (
        <span>
          {' '}
          <a href={contact.source} target="_blank" rel="noreferrer">
            Fonte oficial
          </a>
        </span>
      )}
    </li>
  )
}

export default function OfficialContacts({ report }) {
  const suggested = getSuggestedContacts(report)

  return (
    <div className="official-contacts">
      {suggested.length > 0 && (
        <div className="official-contacts-featured">
          <h4>Contatos que podem ajudar neste relato</h4>
          <ul>{suggested.map((contact) => <ContactLink key={contact.name} contact={contact} />)}</ul>
        </div>
      )}
      <details>
        <summary>Ver outros telefones oficiais da Grande Vitória e do ES</summary>
        <p className="official-contacts-note">
          Canais informativos selecionados pelo tema do relato. A sugestão de setor
          e estes contatos não encaminham uma ocorrência. Para risco imediato, ligue
          190 ou 193. Telefones e horários podem mudar; confira a fonte oficial.
        </p>
        {officialContactGroups.map((group) => (
          <section key={group.title}>
            <h4>{group.title}</h4>
            <ul>{group.contacts.map((contact) => <ContactLink key={contact.name} contact={contact} />)}</ul>
            {group.source && (
              <p><a href={group.source} target="_blank" rel="noreferrer">Lista oficial atualizada de delegacias</a></p>
            )}
            {group.footnote && <p className="official-contacts-note">{group.footnote}</p>}
          </section>
        ))}
        <small>Contatos conferidos em 04/12/2026.</small>
      </details>
    </div>
  )
}
