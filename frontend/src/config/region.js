// Região abrangida pelo projeto: Grande Vitória (ES), formada pelos municípios
// de Vitória, Vila Velha, Serra, Cariacica, Viana, Guarapari e Fundão.
// Para trocar de região, altere apenas este objeto.
export const studyRegion = {
  name: 'Grande Vitória/ES',
  // Nome com a preposição correta, para frases como "relatados na Grande Vitória/ES".
  inName: 'na Grande Vitória/ES',
  center: [-20.3, -40.33],
  zoom: 11,
  municipalities: [
    'Vitória',
    'Vila Velha',
    'Serra',
    'Cariacica',
    'Viana',
    'Guarapari',
    'Fundão',
  ],
  // Limites aproximados da região metropolitana: [sudoeste, nordeste].
  bounds: [
    [-20.87, -40.8],
    [-19.78, -40.05],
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
