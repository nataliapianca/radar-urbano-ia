// Contatos públicos conferidos em páginas oficiais em 04/12/2026.
// Manter fontes e escopo junto dos números; revisar quando os órgãos atualizarem os canais.
const pcDirectory = 'https://pc.es.gov.br/telefones-e-enderecos'

export const officialContactGroups = [
  {
    title: 'Emergência',
    contacts: [
      { name: 'Polícia Militar (CIODES)', phone: '190', href: 'tel:190', note: 'Emergências e risco imediato.', source: 'https://www.es.gov.br/autarquias-e-orgaos/pmes' },
      { name: 'Corpo de Bombeiros', phone: '193', href: 'tel:193', note: 'Incêndio, salvamento e acidentes.', source: 'https://www.es.gov.br/autarquias-e-orgaos/cbmes' },
    ],
  },
  {
    title: 'Polícias e rodovias',
    contacts: [
      { name: 'Polícia Civil do ES — contato geral', phone: '(27) 3198-5914', href: 'tel:+552731985914', note: 'Contato institucional da PCES; para escolher uma unidade, use a lista oficial.', source: pcDirectory, linkLabel: 'Ver delegacias e telefones', link: pcDirectory },
      { name: 'Polícia Civil do ES — Disque-Denúncia', phone: '181', href: 'tel:181', note: 'Denúncia anônima; funciona 24h. Para unidades e boletim, consulte o portal oficial.', source: 'https://pc.es.gov.br/perguntas-frequentes', linkLabel: 'Delegacias e telefones', link: pcDirectory },
      { name: 'Polícia Rodoviária Federal', phone: '191', href: 'tel:191', note: 'Emergências em rodovias federais.', source: 'https://www.gov.br/prf/pt-br/acesso-a-informacao/acoes-e-programas/arquivos/carta-de-servicos-ao-cidadao-prf.pdf' },
      { name: 'PRF no ES — Superintendência', phone: '(27) 3212-6900', href: 'tel:+552732126900', note: 'Contato administrativo; atendimento em dias úteis.', source: 'https://www.gov.br/prf/pt-br/canais-de-atendimento/unidades-prf/espirito-santo' },
      { name: 'Polícia Federal no ES — telefone geral', phone: '(27) 3041-8000', href: 'tel:+552730418000', note: 'Assuntos de competência federal.', source: 'https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/espirito-santo/superintendencia-regional-no-espirito-santo' },
      { name: 'Polícia Federal no ES — plantão 24h', phones: [{ phone: '(27) 3041-8342', href: 'tel:+552730418342' }, { phone: '(27) 3041-8332', href: 'tel:+552730418332' }], note: 'Plantão da Superintendência Regional no ES; use para assuntos federais.', source: 'https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/espirito-santo/superintendencia-regional-no-espirito-santo' },
    ],
  },
  {
    title: 'Guarda Municipal — Grande Vitória',
    contacts: [
      { name: 'Vitória', phone: '190 (via CIODES)', href: 'tel:190', note: 'A Guarda Municipal de Vitória atende ocorrências acionadas pelo 190.', source: 'https://vitoria.es.gov.br/prefeitura/guarda-de-vitoria' },
      { name: 'Serra — Guarda Civil Municipal', phone: '(27) 3252-3711', href: 'tel:+552732523711', note: 'Centro de Controle Operacional; telefone administrativo: (27) 3243-0877.', source: 'https://serra.es.gov.br/pagina/telefones-uteis' },
      { name: 'Cariacica — Guarda Municipal', phone: '(27) 98148-0334', href: 'tel:+5527981480334', note: 'Contato divulgado pela Prefeitura de Cariacica.', source: 'https://cariacica.es.gov.br/noticia/ler/93240/retrospectiva-2025-seguranca-em-cariacica-e-reforcada-com-ampliacao-em-quase-150-do-efetivo-da-guarda-municipal' },
      { name: 'Viana — Guarda Municipal', phone: '(27) 99738-8787', href: 'tel:+5527997388787', note: 'Telefone divulgado pela Prefeitura de Viana.', source: 'https://viana.es.gov.br/pagina/ler/55/telefones-uteis-e-enderecos' },
    ],
    footnote: 'Não foi possível confirmar um telefone direto atualizado da Guarda Municipal para Vila Velha, Guarapari ou Fundão. Em emergência, ligue 190; consulte o portal municipal para outros canais.',
  },
  {
    title: 'Principais delegacias especializadas da PCES — Grande Vitória',
    contacts: [
      { name: 'Homicídios e Proteção à Pessoa (DHPP), Vitória', phone: '(27) 3198-7020', href: 'tel:+552731987020' },
      { name: 'Homicídio e Proteção à Mulher (DHPM), Vitória', phone: '(27) 3198-7034 / (27) 3198-7035', href: 'tel:+552731987034' },
      { name: 'Atendimento à Mulher (DEAM), Vitória', phone: '(27) 3198-5981', href: 'tel:+552731985981' },
      { name: 'Atendimento à Mulher (DEAM), Serra', phone: '(27) 3198-7953', href: 'tel:+552731987953' },
      { name: 'Proteção à Criança e ao Adolescente (DPCA), Vitória', phone: '(27) 3198-8014 / (27) 3198-8015', href: 'tel:+552731988014' },
      { name: 'Crimes Cibernéticos (DRCC), Vitória', phone: '(27) 3198-7081', href: 'tel:+552731987081' },
      { name: 'Proteção ao Meio Ambiente (DEPMA), Vila Velha', phone: '(27) 3198-7908', href: 'tel:+552731987908' },
      { name: 'Delitos de Trânsito (DDT), Vitória', phone: '(27) 3198-8053', href: 'tel:+552731988053' },
      { name: 'Defraudações e Falsificações (DEFA), Vitória', phone: '(27) 3198-7083', href: 'tel:+552731987083' },
      { name: 'Narcóticos (DENARC), Serra', phone: '(27) 3198-7975', href: 'tel:+552731987975' },
      { name: 'Proteção à Pessoa Idosa (DEPPI), Vitória', phone: '(27) 3198-5950', href: 'tel:+552731985950' },
      { name: 'Defesa do Consumidor (DECON), Vitória', phone: '(27) 3198-8057 / (27) 3198-8058', href: 'tel:+552731988057' },
    ],
    source: pcDirectory,
    footnote: 'Atendimento destas unidades: em geral, dias úteis, das 8h às 18h. Confirme telefone, endereço e horário no portal oficial antes de se deslocar. Em risco imediato, ligue 190.',
  },
  {
    title: 'Obras e fiscalização pública',
    contacts: [
      { name: 'DER-ES — atendimento geral', phones: ['3636-4401', '3636-2000', '3636-4400', '3636-2100', '3636-2400'].map((phone) => ({ phone: `(27) ${phone}`, href: `tel:+5527${phone.replace('-', '')}` })), note: 'Obras e rodovias estaduais; a página oficial lista todos os ramais.', source: 'https://der.es.gov.br/agenda-de-contatos' },
    ],
    footnote: 'O IOPES foi extinto em 2019 e sucedido pelo DER-ES. Por isso, os contatos atuais devem ser confirmados com o DER-ES; o ramal antigo informado para o IOPES não foi incluído como contato vigente.',
  },
  {
    title: 'Ministérios Públicos',
    contacts: [
      { name: 'Ministério Público do ES (MPES) — Ouvidoria', phone: '127', href: 'tel:127', note: 'Manifestações e denúncias; atendimento telefônico em dias úteis, das 12h às 18h.', source: 'https://ouvidoria.mpes.mp.br/' },
      { name: 'Ministério Público Federal no ES (MPF)', phone: '(27) 3211-6400', href: 'tel:+552732116400', note: 'Procuradoria da República no Espírito Santo.', source: 'https://www.mpf.mp.br/servicos/mpf-servicos-internas/telefones' },
      { name: 'MPF — atendimento nacional', phone: '0800 000 5640', href: 'tel:08000005640', note: 'Canal nacional de atendimento ao cidadão.', source: 'https://www.mpf.mp.br/servicos/mpf-servicos-internas/telefones' },
    ],
    footnote: 'Os telefones de MPSP, MPRS, MPPR e MPAM informados são de outros estados e não foram exibidos para relatos da Grande Vitória/ES.',
  },
]

const emergency = officialContactGroups[0].contacts
const findContact = (groupTitle, contactName) =>
  officialContactGroups.find((group) => group.title === groupTitle)?.contacts.find((contact) => contact.name === contactName)

function normalized(value = '') {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

export function getSuggestedContacts(report) {
  const text = normalized(`${report.description} ${report.analysis?.suggestedSector || ''}`)
  const address = normalized(report.location?.address || '')
  const contacts = []
  const add = (contact) => { if (contact && !contacts.includes(contact)) contacts.push(contact) }

  if (/incend|fogo|fumaca|explos|resgate|desabamento/.test(text)) {
    add(findContact('Emergência', 'Corpo de Bombeiros'))
    add(findContact('Emergência', 'Polícia Militar (CIODES)'))
  }
  if (/br\s?-?\d|rodovia federal|brasil|estrada federal/.test(text))
    add(findContact('Polícias e rodovias', 'Polícia Rodoviária Federal'))
  if (/crime|roubo|furto|agress|ameac|violencia|desaparecid|policia|seguranca/.test(text)) {
    add(findContact('Emergência', 'Polícia Militar (CIODES)'))
    add(findContact('Polícias e rodovias', 'Polícia Civil do ES — Disque-Denúncia'))
  }
  if (/mulher|feminic|violencia domestica/.test(text))
    add(findContact('Principais delegacias especializadas da PCES — Grande Vitória', 'Atendimento à Mulher (DEAM), Vitória'))
  if (/crianca|adolescente|menor/.test(text))
    add(findContact('Principais delegacias especializadas da PCES — Grande Vitória', 'Proteção à Criança e ao Adolescente (DPCA), Vitória'))
  if (/homicid|morte|assassin/.test(text))
    add(findContact('Principais delegacias especializadas da PCES — Grande Vitória', 'Homicídios e Proteção à Pessoa (DHPP), Vitória'))
  if (/internet|digital|cibernet|golpe online/.test(text))
    add(findContact('Principais delegacias especializadas da PCES — Grande Vitória', 'Crimes Cibernéticos (DRCC), Vitória'))
  if (/transito|semaforo|acidente|colis|veiculo/.test(text))
    add(findContact('Principais delegacias especializadas da PCES — Grande Vitória', 'Delitos de Trânsito (DDT), Vitória'))
  if (/meio ambiente|poluic|ambient|esgoto|desmat|animal/.test(text))
    add(findContact('Principais delegacias especializadas da PCES — Grande Vitória', 'Proteção ao Meio Ambiente (DEPMA), Vila Velha'))
  if (/rodovia|estrada|buraco|asfalto|obra publica/.test(text))
    add(findContact('Obras e fiscalização pública', 'DER-ES — atendimento geral'))

  if (/transito|semaforo|acidente|colis|crime|roubo|furto|ameac|seguranca/.test(text)) {
    const gcm = officialContactGroups.find((group) => group.title.startsWith('Guarda Municipal'))
    const city = address.includes('vitoria')
      ? 'Vitória'
      : address.includes('serra')
        ? 'Serra'
        : address.includes('cariacica')
          ? 'Cariacica'
          : address.includes('viana')
            ? 'Viana'
            : null
    if (city) add(gcm.contacts.find((contact) => contact.name.startsWith(city)))
  }

  if (contacts.length === 0 && report.analysis?.category === 'Segurança') {
    add(findContact('Emergência', 'Polícia Militar (CIODES)'))
    add(findContact('Polícias e rodovias', 'Polícia Civil do ES — Disque-Denúncia'))
  }

  return contacts
}

export { emergency }

