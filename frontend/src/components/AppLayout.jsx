import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { studyRegion } from '../config/region'
import Icon from './Icon'

const navigation = [
  { to: '/', label: 'Registrar relato', short: 'Registrar', icon: 'plus', end: true },
  { to: '/relatos', label: 'Ocorrências', icon: 'list' },
  { to: '/mapa', label: 'Mapa', icon: 'map' },
  { to: '/painel', label: 'Painel', icon: 'grid' },
]

export default function AppLayout() {
  const { pathname } = useLocation()
  const mainRef = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="app">
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>
      <header className="site-header">
        <div className="header-inner">
          <Link
            className="brand"
            to="/"
            aria-label="Radar Urbano IA — registrar relato"
          >
            <span className="brand-mark">
              <Icon name="radar" size={30} />
            </span>
            <span>
              Radar Urbano <span className="brand-ai">IA</span>
              <small>Um olhar atento à cidade</small>
            </span>
          </Link>
          <nav className="main-navigation" aria-label="Navegação principal">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  'nav-link' + (isActive ? ' active' : '')
                }
              >
                <Icon name={item.icon} size={18} />
                <span className="nav-label">{item.label}</span>
                {item.short && (
                  <span className="nav-label-short">{item.short}</span>
                )}
              </NavLink>
            ))}
          </nav>
          <span className="region-pill" title="Região abrangida">
            <Icon name="pin" size={15} />
            {studyRegion.name}
          </span>
        </div>
      </header>
      <main
        id="conteudo"
        ref={mainRef}
        tabIndex={-1}
        className="container main-content"
      >
        <Outlet />
      </main>
      <footer className="site-footer container">
        <span>
          Radar Urbano IA <span className="footer-separator">/</span> Projeto
          Integrador IV
        </span>
        <span>Participação cidadã. Informação para cuidar da cidade.</span>
        <small className="footer-attribution">
          Mapas e endereços ©{' '}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
          >
            OpenStreetMap
          </a>{' '}
          contributors · Busca de endereços por{' '}
          <a href="https://www.geoapify.com/" target="_blank" rel="noreferrer">
            Geoapify
          </a>
        </small>
      </footer>
    </div>
  )
}
