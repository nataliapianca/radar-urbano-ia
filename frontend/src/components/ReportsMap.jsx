import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import { studyRegion, tileLayer } from '../config/region'
import {
  analysisLabels,
  analysisState,
  formatCoordinates,
  reportTitle,
} from '../utils/formatters'

// Mesmas cores sólidas das prioridades no CSS (--prio-*-solid).
const priorityColors = {
  Alta: '#a8282e',
  Média: '#b35a1b',
  Baixa: '#26408b',
}
const pendingColor = '#6f766b'

// O conteúdo vem dos relatos (texto do usuário): monta com textContent, nunca innerHTML.
function popupContent(report, onOpen) {
  const root = document.createElement('div')
  root.className = 'map-popup'
  const title = document.createElement('strong')
  title.textContent = reportTitle(report)
  const place = document.createElement('span')
  place.textContent = formatCoordinates(report.location)
  const priority = document.createElement('span')
  priority.className = 'map-popup-priority'
  priority.textContent = report.analysis
    ? 'Prioridade ' + report.analysis.priority.toLowerCase()
    : analysisLabels[analysisState(report)]
  const link = document.createElement('a')
  link.href = '/relatos/' + report.id
  link.textContent = 'Ver relato'
  link.addEventListener('click', (event) => {
    event.preventDefault()
    onOpen(report.id)
  })
  root.append(title, place, priority, link)
  return root
}

export default function ReportsMap({
  reports,
  focus,
  initialView,
  className = 'leaflet-map',
}) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const layerRef = useRef(null)
  const markersRef = useRef(new Map())
  const navigate = useNavigate()
  const navigateRef = useRef(navigate)
  // A visão inicial só é usada na criação do mapa.
  const initialViewRef = useRef(initialView)

  useEffect(() => {
    navigateRef.current = navigate
  }, [navigate])

  useEffect(() => {
    const map = L.map(containerRef.current, {
      center: initialViewRef.current?.center ?? studyRegion.center,
      zoom: initialViewRef.current?.zoom ?? studyRegion.zoom,
      scrollWheelZoom: false,
    })
    L.tileLayer(tileLayer.url, {
      attribution: tileLayer.attribution,
      maxZoom: tileLayer.maxZoom,
    }).addTo(map)
    mapRef.current = map
    layerRef.current = L.layerGroup().addTo(map)
    // O tamanho do contêiner muda com o layout: o Leaflet precisa recalcular.
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(containerRef.current)
    return () => {
      observer.disconnect()
      map.remove()
      mapRef.current = null
      layerRef.current = null
    }
  }, [])

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return
    // A lista é atualizada enquanto a IA classifica: preserva o popup aberto.
    let openId = null
    for (const [id, marker] of markersRef.current)
      if (marker.isPopupOpen()) openId = id
    layer.clearLayers()
    markersRef.current.clear()
    const openReport = (id) => navigateRef.current('/relatos/' + id)
    for (const report of reports) {
      const { latitude, longitude } = report.location
      const marker = L.circleMarker([latitude, longitude], {
        radius: 11,
        color: '#ffffff',
        weight: 3,
        fillColor: priorityColors[report.analysis?.priority] || pendingColor,
        fillOpacity: 1,
      })
        .bindPopup(() => popupContent(report, openReport))
        .bindTooltip(reportTitle(report), { direction: 'top', offset: [0, -10] })
        .addTo(layer)
      markersRef.current.set(report.id, marker)
    }
    markersRef.current.get(openId)?.openPopup()
  }, [reports])

  useEffect(() => {
    const marker = focus && markersRef.current.get(focus.id)
    if (!marker) return
    const map = mapRef.current
    map.setView(marker.getLatLng(), Math.max(map.getZoom(), 16))
    marker.openPopup()
    containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [focus])

  return (
    <div
      ref={containerRef}
      className={className}
      role="region"
      aria-label={'Mapa de ocorrências ' + studyRegion.inName}
    />
  )
}
