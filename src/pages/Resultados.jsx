import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import CompanyCard from '../components/CompanyCard.jsx'

function exportCSV(empresas, filename = 'leads.csv') {
  const headers = ['Nome', 'Localização', 'Tamanho', 'Segmento', 'Descrição', 'Site', 'LinkedIn']
  const rows = empresas.map(e => [
    e.nome, e.localizacao, e.tamanho, e.segmento,
    `"${e.descricao.replace(/"/g, '""')}"`, e.site, e.linkedin
  ])
  const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

export default function Resultados() {
  const navigate = useNavigate()
  const { results, searchParams, processingTime } = useApp()
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  // If no results, show placeholder
  const empresas = results || []
  const total = empresas.length
  const totalPages = Math.ceil(total / perPage)
  const paginated = empresas.slice((page - 1) * perPage, page * perPage)

  const segLabel = searchParams?.segmentos?.join(', ') || 'Empresas'
  const locLabel = searchParams?.localizacaoLabel || 'Brasil todo'

  return (
    <div className="min-h-screen bg-[#f5f5f7] pb-16">
      <div className="max-w-6xl mx-auto px-4 pt-8">

        {/* Breadcrumb */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#2b27c1] mb-6 transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Nova busca
        </button>

        {/* Header */}
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-8">
          Resultados:{' '}
          <span className="text-[#2b27c1]">{segLabel}</span>
          {' '}em {locLabel}
        </h1>

        {/* Stats panel */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-8 flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#2b27c1]/10 rounded-xl flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#2b27c1">
                <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
              </svg>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide">Empresas encontradas</p>
              <p className="text-2xl font-bold text-[#040090]">{total}/{total}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#00f6ff]/15 rounded-xl flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#040090">
                <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/>
              </svg>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide">Tempo de processamento</p>
              <p className="text-2xl font-bold text-[#040090]">{processingTime || 95}s</p>
            </div>
          </div>

          <div className="ml-auto">
            <button
              onClick={() => exportCSV(empresas, `leads_${segLabel.replace(/,\s*/g, '_')}.csv`)}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#2b27c1] hover:bg-[#040090] text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-sm"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              Exportar CSV
            </button>
          </div>
        </div>

        {/* Company grid */}
        {empresas.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-lg font-medium mb-2">Nenhum resultado encontrado</p>
            <p className="text-sm">Tente ajustar os critérios de busca</p>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 gap-4 mb-8">
              {paginated.map(empresa => (
                <CompanyCard key={empresa.id} empresa={empresa} />
              ))}
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span>Por página:</span>
                {[10, 20, 50].map(n => (
                  <button
                    key={n}
                    onClick={() => { setPerPage(n); setPage(1) }}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${
                      perPage === n
                        ? 'bg-[#2b27c1] text-white'
                        : 'bg-white border border-gray-200 text-gray-600 hover:border-[#2b27c1] hover:text-[#2b27c1]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:border-[#2b27c1] hover:text-[#2b27c1] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Anterior
                </button>
                <span className="text-sm text-gray-500 font-medium px-2">
                  {page} / {totalPages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:border-[#2b27c1] hover:text-[#2b27c1] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Próximo
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
