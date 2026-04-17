import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'

const UFS = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS',
  'MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO']

const SIZES = ['1-10','11-50','51-200','201-500','501-1000','1001-5000','5001-10000','+10001']

export default function Home() {
  const navigate = useNavigate()
  const { startSearch } = useApp()

  const [segInput, setSegInput] = useState('')
  const [segmentos, setSegmentos] = useState([])
  const [tamanhos, setTamanhos] = useState([])
  const [brasilTodo, setBrasilTodo] = useState(true)
  const [ufs, setUfs] = useState([])
  const [errors, setErrors] = useState({})

  const addSegmento = (e) => {
    if (e.key === 'Enter' && segInput.trim()) {
      e.preventDefault()
      if (segmentos.length >= 3) return
      if (!segmentos.includes(segInput.trim())) {
        setSegmentos([...segmentos, segInput.trim()])
      }
      setSegInput('')
    }
  }

  const removeSegmento = (s) => setSegmentos(segmentos.filter(x => x !== s))

  const toggleTamanho = (t) => {
    if (tamanhos.includes(t)) {
      setTamanhos(tamanhos.filter(x => x !== t))
    } else if (tamanhos.length < 3) {
      setTamanhos([...tamanhos, t])
    }
  }

  const toggleBrasilTodo = () => {
    setBrasilTodo(true)
    setUfs([])
  }

  const toggleUf = (uf) => {
    setBrasilTodo(false)
    if (ufs.includes(uf)) {
      setUfs(ufs.filter(x => x !== uf))
      if (ufs.length === 1) setBrasilTodo(true)
    } else if (ufs.length < 3) {
      setUfs([...ufs, uf])
    }
  }

  const handleSubmit = () => {
    const errs = {}
    if (segmentos.length === 0) errs.segmentos = 'Adicione pelo menos 1 segmento'
    if (tamanhos.length === 0) errs.tamanhos = 'Selecione pelo menos 1 faixa de tamanho'
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    const localizacaoLabel = brasilTodo ? 'Brasil todo' : ufs.join(', ')
    startSearch({ segmentos, tamanhos, localizacao: brasilTodo ? 'Brasil todo' : ufs, localizacaoLabel })
    navigate('/processando')
  }

  return (
    <div className="min-h-screen bg-[#f5f5f7] pb-16">
      <div className="max-w-2xl mx-auto px-4 pt-12">

        {/* Badge + Title */}
        <div className="text-center mb-10">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold tracking-widest bg-[#2b27c1]/10 text-[#2b27c1] mb-5 uppercase">
            Caça-Leads · Bondy
          </span>
          <h1 className="text-4xl font-bold text-[#040090] leading-tight">
            Buscar Empresas-alvo
          </h1>
        </div>

        {/* Info box */}
        <div className="flex gap-3 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm mb-8">
          <div className="w-5 h-5 rounded-full bg-[#2b27c1]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="#2b27c1">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
            </svg>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">
            Defina o perfil da empresa-alvo. O sistema buscará até{' '}
            <strong className="text-[#040090]">50 empresas</strong>{' '}
            que dão "match" com seus critérios usando inteligência artificial e dados públicos no Google e LinkedIn.
          </p>
        </div>

        {/* Form card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-8">

          {/* Campo 1: Segmentos */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-semibold text-gray-800">
                Segmento-alvo <span className="text-red-400">*</span>
              </label>
              <span className="text-xs text-gray-400">{segmentos.length}/3 segmentos</span>
            </div>

            <div className={`flex flex-wrap gap-2 p-3 rounded-xl border bg-gray-50 min-h-[48px] items-center transition-all ${
              errors.segmentos ? 'border-red-300' : 'border-gray-200 focus-within:border-[#2b27c1]'
            }`}>
              {segmentos.map(s => (
                <span key={s} className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#2b27c1] text-white text-xs font-medium rounded-full">
                  {s}
                  <button onClick={() => removeSegmento(s)} className="hover:opacity-70 transition-opacity">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                    </svg>
                  </button>
                </span>
              ))}
              {segmentos.length < 3 && (
                <input
                  type="text"
                  value={segInput}
                  onChange={e => setSegInput(e.target.value)}
                  onKeyDown={addSegmento}
                  placeholder={segmentos.length === 0 ? 'Digite e pressione Enter...' : 'Adicionar mais...'}
                  className="flex-1 min-w-[160px] bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
                />
              )}
            </div>
            {errors.segmentos && <p className="text-xs text-red-400 mt-1.5">{errors.segmentos}</p>}
            <p className="text-xs text-gray-400 mt-1.5">{segmentos.length}/3 segmentos · pressione Enter para adicionar</p>
          </div>

          {/* Campo 2: Tamanho */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-semibold text-gray-800">
                Tamanho da empresa <span className="text-red-400">*</span>
              </label>
              <span className="text-xs text-gray-400">Selecione até 3 faixas</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {SIZES.map(s => (
                <button
                  key={s}
                  onClick={() => toggleTamanho(s)}
                  className={tamanhos.includes(s) ? 'size-btn-active' : 'size-btn'}
                >
                  {s}
                </button>
              ))}
            </div>
            {errors.tamanhos && <p className="text-xs text-red-400 mt-1.5">{errors.tamanhos}</p>}
            <p className="text-xs text-gray-400 mt-1.5">{tamanhos.length}/3 faixas selecionadas</p>
          </div>

          {/* Campo 3: Localização */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-semibold text-gray-800">
                Localização <span className="text-red-400">*</span>
              </label>
              <span className="text-xs text-gray-400">Brasil todo ou até 3 estados (UFs)</span>
            </div>

            {/* Brasil todo toggle */}
            <div className="flex flex-wrap gap-2 mb-3">
              <button
                onClick={toggleBrasilTodo}
                className={brasilTodo
                  ? 'flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border-2 border-[#2b27c1] bg-[#2b27c1]/8 text-[#2b27c1]'
                  : 'flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border border-gray-200 text-gray-600 hover:border-[#2b27c1] hover:text-[#2b27c1] transition-all'}
              >
                🇧🇷 Brasil todo
              </button>
            </div>

            {/* UF grid */}
            <div className="grid grid-cols-9 gap-1.5">
              {UFS.map(uf => (
                <button
                  key={uf}
                  onClick={() => toggleUf(uf)}
                  className={ufs.includes(uf) ? 'uf-btn-active' : 'uf-btn'}
                >
                  {uf}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-1.5">{ufs.length}/3 estados selecionados</p>
          </div>

          {/* CTA */}
          <div className="pt-2">
            <button
              onClick={handleSubmit}
              className="w-full py-4 bg-[#2b27c1] hover:bg-[#040090] text-white font-semibold text-base rounded-2xl transition-all duration-200 flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
            >
              Iniciar Mapeamento
              <span>🚀</span>
            </button>
            <p className="text-center text-xs text-gray-400 mt-3">
              ⏳ O processo de busca profunda com IA pode levar alguns minutos.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
