import { useEffect } from 'react'

// Define o título da aba do navegador para a tela atual.
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = (title ? title + ' | ' : '') + 'Radar Urbano IA'
  }, [title])
}
