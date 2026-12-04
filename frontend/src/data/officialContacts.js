import { studyRegion } from '../config/region'
import { municipalityOf, normalizeSearch } from '../utils/formatters'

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

const group = (title) =>
  officialContactGroups.find((item) => item.title.startsWith(title)).contacts
const contact = (title, name) =>
  group(title).find((item) => item.name.startsWith(name))

// Cada regra liga termos do relato (sem acento, comparados a partir do início
// da palavra) aos contatos indicados. Os termos são específicos para evitar
// falsos acertos, como "menor movimento" indicar a delegacia da criança.
// Problemas de zeladoria (buraco, esgoto, lixo, semáforo) são da prefeitura
// e não sugerem delegacias.
const rules = [
  {
    pattern: /\b(incendi|fogo|fumaca|explos|desabamento|desabou|soterrad)/,
    contacts: [['Emergência', 'Corpo de Bombeiros'], ['Emergência', 'Polícia Militar']],
  },
  {
    pattern: /\b(acidente|atropel|colisao|capotou|ferid)/,
    contacts: [['Emergência', 'Polícia Militar'], ['Emergência', 'Corpo de Bombeiros']],
  },
  {
    pattern: /\b(br ?-? ?\d{3}|rodovia federal)/,
    contacts: [['Polícias e rodovias', 'Polícia Rodoviária Federal']],
  },
  {
    pattern: /\b(es ?-? ?\d{3}|rodovia estadual)/,
    contacts: [['Obras e fiscalização pública', 'DER-ES']],
  },
  {
    pattern: /\b(crime|roub|furt|assalt|agress|ameac|violencia|insegur|trafico|tiroteio|disparo|arrombad|vandaliz|desaparecid)/,
    contacts: [['Emergência', 'Polícia Militar'], ['Polícias e rodovias', 'Polícia Civil do ES — Disque-Denúncia']],
    cityGuard: true,
  },
  {
    pattern: /\b(violencia domestica|feminicid|agressao a mulher|mulher agredida)/,
    contacts: [['Principais delegacias', 'Atendimento à Mulher (DEAM), Vitória']],
  },
  {
    pattern: /\b(abuso infantil|exploracao infantil|trabalho infantil|crianca abandonada|maus-?tratos a crianca)/,
    contacts: [['Principais delegacias', 'Proteção à Criança e ao Adolescente']],
  },
  {
    pattern: /\b(homicidi|assassinat|corpo encontrado)/,
    contacts: [['Principais delegacias', 'Homicídios e Proteção à Pessoa']],
  },
  {
    pattern: /\b(golpe (online|virtual|pela internet)|crime (cibernetico|virtual)|fraude (online|virtual))/,
    contacts: [['Principais delegacias', 'Crimes Cibernéticos']],
  },
  {
    pattern: /\b(crime ambiental|desmatament|queimada|maus-?tratos a animais|descarte ilegal)/,
    contacts: [['Principais delegacias', 'Proteção ao Meio Ambiente']],
  },
]

export function getSuggestedContacts(report) {
  const text = normalizeSearch(
    report.description + ' ' + (report.analysis?.suggestedSector || ''),
  )
  const contacts = []
  const add = (item) => {
    if (item && !contacts.includes(item)) contacts.push(item)
  }
  let cityGuard = false

  for (const rule of rules) {
    if (!rule.pattern.test(text)) continue
    rule.contacts.forEach(([title, name]) => add(contact(title, name)))
    cityGuard ||= Boolean(rule.cityGuard)
  }

  if (contacts.length === 0 && report.analysis?.category === 'Segurança') {
    add(contact('Emergência', 'Polícia Militar'))
    add(contact('Polícias e rodovias', 'Polícia Civil do ES — Disque-Denúncia'))
    cityGuard = true
  }

  if (cityGuard) {
    const city = municipalityOf(report, studyRegion.municipalities)
    if (city) add(group('Guarda Municipal').find((item) => item.name.startsWith(city)))
  }

  return contacts
}
