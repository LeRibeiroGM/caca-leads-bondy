import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { buscarEmpresas } from '../services/api.js'

const STEPS = [
  { label: 'Validando critérios',                   doneAt: 5    },  // 5s
  { label: 'Montando sua pesquisa hiper-focada',     doneAt: 18   },  // 18s
  { label: 'Vasculhando a internet',                 doneAt: null },  // aguarda API
  { label: 'Analisando e estruturando resultados',   doneAt: null },  // últimos 4s
]

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  )
}

function Spinner() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
      style={{ animation: 'spin 1.4s linear infinite' }}>
      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
    </svg>
  )
}

function LogoCarousel() {
  const [active, setActive] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setActive(a => (a + 1) % 2), 1800)
    return () => clearInterval(t)
  }, [])
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 10 }}>
      {[
        { label: 'Google', color: active === 0 ? '#2b27c1' : '#f3f4f6', text: active === 0 ? 'white' : '#999' },
        { label: 'LinkedIn', color: active === 1 ? '#0077b5' : '#f3f4f6', text: active === 1 ? 'white' : '#999' },
      ].map(({ label, color, text }, i) => (
        <React.Fragment key={label}>
          {i === 1 && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#ddd', animation: 'pulse 1.2s infinite' }} />}
          <span style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '5px 12px', borderRadius: 10,
            background: color, color: text,
            fontSize: 12, fontWeight: 600,
            transition: 'all 0.5s',
            boxShadow: color !== '#f3f4f6' ? '0 3px 10px rgba(0,0,0,0.2)' : 'none',
          }}>
            {label}
          </span>
        </React.Fragment>
      ))}
    </div>
  )
}

export default function Processando() {
  const navigate = useNavigate()
  const { searchParams, finishSearch, failSearch } = useApp()
  const [stepState, setStepState] = useState(['waiting', 'waiting', 'waiting', 'waiting'])
  const [activeStep, setActiveStep] = useState(0)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)
  const timers = useRef([])
  const progressTimer = useRef(null)
  const apiDone = useRef(false)

  // ── Helpers ────────────────────────────────────────────────────────────────
  const setStep = (i, state) => setStepState(prev => {
    const next = [...prev]
    next[i] = state
    return next
  })

  const clearAll = () => {
    timers.current.forEach(clearTimeout)
    clearInterval(progressTimer.current)
  }

  // ── Progress animation: cresce suavemente até target ──────────────────────
  const startProgress = (target, duration) => {
    clearInterval(progressTimer.current)
    const start = progress
    const startTime = Date.now()
    progressTimer.current = setInterval(() => {
      const elapsed = Date.now() - startTime
      const pct = Math.min(elapsed / duration, 1)
      const val = start + (target - start) * pct
      setProgress(Math.min(val, target))
      if (pct >= 1) clearInterval(progressTimer.current)
    }, 80)
  }

  // ── Main flow ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!searchParams) { navigate('/'); return }

    // Step 0: imediato
    setStep(0, 'processing'); setActiveStep(0)
    startProgress(12, 5000)

    timers.current.push(setTimeout(() => {
      setStep(0, 'done'); setStep(1, 'processing'); setActiveStep(1)
      startProgress(35, 13000)
    }, 5000))

    timers.current.push(setTimeout(() => {
      setStep(1, 'done'); setStep(2, 'processing'); setActiveStep(2)
      startProgress(88, 90000) // Cresce devagar até a API responder
    }, 18000))

    // ── Dispara a API real ─────────────────────────────────────────────────
    const localizacao = searchParams.localizacaoLabel || 'Brasil todo'
    buscarEmpresas({
      segmentos: searchParams.segmentos,
      tamanhos: searchParams.tamanhos,
      localizacao,
    })
      .then((data) => {
        apiDone.current = true
        // Step 3: animação de conclusão (4s)
        setStep(2, 'done'); setStep(3, 'processing'); setActiveStep(3)
        startProgress(97, 4000)

        timers.current.push(setTimeout(() => {
          setStep(3, 'done')
          setProgress(100)
          clearAll()
          finishSearch(data)
          navigate('/resultados')
        }, 4000))
      })
      .catch((err) => {
        clearAll()
        setError(err.message || 'Erro ao conectar com o servidor.')
        failSearch(err.message)
      })

    return clearAll
  }, [])

  // ── Render ─────────────────────────────────────────────────────────────────
  const icons = {
    waiting:    <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#d1d5db' }}/>,
    processing: <Spinner />,
    done:       <CheckIcon />,
  }
  const iconBg = { waiting: '#f3f4f6', processing: 'rgba(43,39,193,0.12)', done: '#d1fae5' }
  const iconColor = { waiting: '', processing: '#2b27c1', done: '#059669' }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f7', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px' }}>
      <style>{`
        @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.25} }
      `}</style>
      <div style={{ width: '100%', maxWidth: 520 }}>

        {/* Warning */}
        <div style={{ display: 'flex', gap: 12, padding: '14px 18px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 18, marginBottom: 20 }}>
          <span style={{ fontSize: 20, flexShrink: 0 }}>⚠️</span>
          <p style={{ fontSize: 13.5, color: '#92400e', fontWeight: 500, lineHeight: 1.5 }}>
            Por favor, não feche esta aba. A busca leva em torno de <strong>1–2 minutos</strong> para garantir a melhor qualidade dos dados.
          </p>
        </div>

        {/* Card */}
        <div style={{ background: 'white', borderRadius: 22, border: '1px solid #f0f0f0', boxShadow: '0 2px 16px rgba(0,0,0,0.05)', padding: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#040090', marginBottom: 4 }}>Buscando empresas...</h2>
          <p style={{ fontSize: 13, color: '#888', marginBottom: 28 }}>
            {searchParams?.segmentos?.join(', ')} · {searchParams?.localizacaoLabel || 'Brasil todo'}
          </p>

          {/* Error state */}
          {error && (
            <div style={{ padding: '14px 18px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 14, marginBottom: 24 }}>
              <p style={{ fontSize: 13.5, color: '#dc2626', fontWeight: 600, marginBottom: 4 }}>Erro na busca</p>
              <p style={{ fontSize: 13, color: '#dc2626' }}>{error}</p>
              <button
                onClick={() => navigate('/')}
                style={{ marginTop: 12, padding: '8px 16px', background: '#dc2626', color: 'white', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
              >
                Tentar novamente
              </button>
            </div>
          )}

          {/* Steps */}
          {!error && (
            <div style={{ marginBottom: 28 }}>
              {STEPS.map((step, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 14, padding: '10px 12px',
                  borderRadius: 14, marginBottom: 6,
                  background: stepState[i] === 'processing' ? 'rgba(43,39,193,0.04)' : 'transparent',
                  transition: 'background 0.4s',
                }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: iconBg[stepState[i]], color: iconColor[stepState[i]],
                  }}>
                    {icons[stepState[i]]}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <span style={{
                        fontSize: 13.5,
                        color: stepState[i] === 'processing' ? '#2b27c1' : stepState[i] === 'done' ? '#059669' : '#aaa',
                        fontWeight: stepState[i] === 'processing' ? 600 : stepState[i] === 'done' ? 500 : 400,
                      }}>
                        {step.label}
                      </span>
                      <span style={{
                        fontSize: 11.5,
                        color: stepState[i] === 'processing' ? '#2b27c1' : stepState[i] === 'done' ? '#059669' : '#ccc',
                      }}>
                        {stepState[i] === 'processing' ? 'Processando...' : stepState[i] === 'done' ? 'Concluído' : 'Aguardando'}
                      </span>
                    </div>
                    {i === 2 && stepState[i] === 'processing' && <LogoCarousel />}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Progress bar */}
          {!error && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: '#aaa' }}>Progresso</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#2b27c1' }}>{Math.round(progress)}%</span>
              </div>
              <div style={{ height: 8, background: '#f0f0f0', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', width: `${progress}%`,
                  background: 'linear-gradient(90deg, #2b27c1, #00f6ff)',
                  borderRadius: 999, transition: 'width 0.3s ease',
                }} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
