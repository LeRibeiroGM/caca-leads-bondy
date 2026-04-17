import React, { createContext, useContext, useState } from 'react'

const AppContext = createContext(null)

// ─── Histórico local (localStorage) ─────────────────────────────────────────
function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem('caca_leads_history') || '[]')
  } catch {
    return []
  }
}

function saveHistory(history) {
  try {
    localStorage.setItem('caca_leads_history', JSON.stringify(history.slice(0, 50)))
  } catch {}
}

export function AppProvider({ children }) {
  const [searchParams, setSearchParams] = useState(null)
  const [results, setResults] = useState(null)
  const [processingTime, setProcessingTime] = useState(0)
  const [history, setHistory] = useState(loadHistory)

  const startSearch = (params) => {
    setSearchParams(params)
    setResults(null)
  }

  // Chamado pelo backend quando a busca termina com sucesso
  const finishSearch = (apiResponse) => {
    const empresas = (apiResponse.empresas || []).map((e) => ({
      id: e.id,
      nome: e.nome,
      localizacao: e.localizacao || '—',
      tamanho: e.num_funcionarios || '—',
      segmento: e.setor || searchParams?.segmentos?.[0] || '—',
      descricao: e.descricao || '',
      site: e.site_url || null,
      linkedin: e.linkedin_url,
      matchScore: e.match_score,
    }))

    setResults(empresas)
    setProcessingTime(Math.round(apiResponse.tempo_segundos || 0))

    // Persiste no histórico
    const entry = {
      id: String(Date.now()),
      date: new Date().toISOString(),
      segmentos: apiResponse.segmentos || searchParams?.segmentos || [],
      tamanhos: searchParams?.tamanhos || [],
      localizacao: apiResponse.localizacao || searchParams?.localizacaoLabel || 'Brasil todo',
      status: 'concluido',
      empresas: apiResponse.total || empresas.length,
      tempo: `${Math.round(apiResponse.tempo_segundos || 0)}s`,
      results: empresas,
    }

    setHistory((prev) => {
      const next = [entry, ...prev]
      saveHistory(next)
      return next
    })
  }

  // Chamado quando o backend retorna erro
  const failSearch = (errorMessage) => {
    const entry = {
      id: String(Date.now()),
      date: new Date().toISOString(),
      segmentos: searchParams?.segmentos || [],
      tamanhos: searchParams?.tamanhos || [],
      localizacao: searchParams?.localizacaoLabel || 'Brasil todo',
      status: 'falhou',
      empresas: 0,
      tempo: '—',
      results: [],
      erro: errorMessage,
    }

    setHistory((prev) => {
      const next = [entry, ...prev]
      saveHistory(next)
      return next
    })
  }

  const loadHistoryResult = (entry) => {
    setResults(entry.results)
    setSearchParams({
      segmentos: entry.segmentos,
      tamanhos: entry.tamanhos,
      localizacaoLabel: entry.localizacao,
    })
    setProcessingTime(parseInt(entry.tempo) || 0)
  }

  return (
    <AppContext.Provider
      value={{
        searchParams, setSearchParams,
        results, setResults,
        processingTime, setProcessingTime,
        history, setHistory,
        startSearch, finishSearch, failSearch,
        loadHistoryResult,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
