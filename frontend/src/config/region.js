// Região de estudo exibida no mapa. Provisória até a definição do P21:
// para trocar de região, altere apenas este objeto.
export const studyRegion = {
  name: 'Vitória/ES',
  center: [-20.2976, -40.2958],
  zoom: 13,
  // Limites aproximados do município: [sudoeste, nordeste].
  bounds: [
    [-20.323, -40.365],
    [-20.225, -40.22],
  ],
}

// Camada de mapa. O uso dos servidores do OpenStreetMap é adequado a
// desenvolvimento e demonstração; em produção, troque por um provedor de mapas.
export const tileLayer = {
  url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  maxZoom: 19,
}
