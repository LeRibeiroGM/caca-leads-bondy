import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { buscarHistorico, exportarCSV } from '../services/api.js'

function formatDate(str) {
  if (!str) return '—'
  // DD/MM/YYYY HH:mm (vem do Sheets) ou ISO
  if (str.includes('/')) return str
  try {
    const d = new Date(str)
    return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'})
      + ' · ' + d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})
  } catch { return str }
}

export default function Historico() {
  const navigate = useNavigate()
  const { history: localHistory, setResults, setSearchParams: setCtxParams } = useApp()
  const [history, setHistory]   = useState(localHistory || [])
  const [loading, setLoading]   = useState(true)
  const [search,  setSearch]    = useState('')
  const [histPage, setHistPage] = useState(1)
  const perH = 5

  // Carrega histórico do Sheets ao montar
  useEffect(() => {
    buscarHistorico()
      .then(rows => { if (rows.length > 0) setHistory(rows) })
      .catch(() => { /* usa histórico local em caso de erro */ })
      .finally(() => setLoading(false))
  }, [])

  const filtered = history.filter(h => {
    const q = search.toLowerCase()
    return (
      (h.segmentos||[]).some(s => s.toLowerCase().includes(q)) ||
      (h.localizacao||'').toLowerCase().includes(q) ||
      (h.tamanhos||[]).some(t => t.toLowerCase().includes(q))
    )
  })

  const totalH   = Math.ceil(filtered.length / perH)
  const paginated = filtered.slice((histPage-1)*perH, histPage*perH)

  const handleVerLista = (entry) => {
    // Se tiver results em memória usa, senão vai para home para refazer
    if (entry.results && entry.results.length > 0) {
      setResults(entry.results)
      setCtxParams({ segmentos: entry.segmentos, tamanhos: entry.tamanhos, localizacaoLabel: entry.localizacao })
      navigate('/resultados')
    } else {
      navigate('/')
    }
  }

  return (
    <div style={{minHeight:'100vh',background:'#f5f5f7',paddingBottom:64}}>
      <div style={{maxWidth:860,margin:'0 auto',padding:'32px 20px'}}>

        {/* Header */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:28,flexWrap:'wrap',gap:12}}>
          <h1 style={{fontSize:26,fontWeight:700,color:'#040090'}}>🗂️ Seu Histórico de Buscas</h1>
          <button onClick={()=>navigate('/')} style={{display:'flex',alignItems:'center',gap:7,padding:'10px 20px',background:'#2b27c1',color:'white',border:'none',borderRadius:14,fontSize:13,fontWeight:600,cursor:'pointer'}}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            Nova Busca
          </button>
        </div>

        {/* Search */}
        <div style={{position:'relative',marginBottom:16}}>
          <svg style={{position:'absolute',left:14,top:'50%',transform:'translateY(-50%)',color:'#bbb'}} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input
            value={search}
            onChange={e=>{setSearch(e.target.value);setHistPage(1)}}
            placeholder="Filtrar por segmento, localização ou tamanho..."
            style={{width:'100%',padding:'12px 16px 12px 42px',background:'white',border:'1.5px solid #e5e5e5',borderRadius:14,fontSize:13.5,color:'#333',outline:'none',fontFamily:'Poppins,sans-serif',boxSizing:'border-box'}}
          />
        </div>

        {/* Count */}
        {loading
          ? <p style={{fontSize:12.5,color:'#aaa',marginBottom:16}}>Carregando histórico...</p>
          : <p style={{fontSize:12.5,color:'#aaa',marginBottom:16}}>{filtered.length} busca{filtered.length!==1?'s':''} encontrada{filtered.length!==1?'s':''}</p>
        }

        {/* List */}
        {paginated.length === 0 && !loading ? (
          <div style={{textAlign:'center',padding:'80px 0',color:'#aaa'}}>
            <p style={{fontSize:16,fontWeight:500,marginBottom:8}}>Nenhuma busca encontrada</p>
            <p style={{fontSize:13}}>Faça sua primeira busca clicando em "Nova Busca"</p>
          </div>
        ) : (
          <div style={{marginBottom:24}}>
            {paginated.map(h => (
              <div key={h.id} style={{background:'white',borderRadius:20,border:'1px solid #f0f0f0',boxShadow:'0 2px 10px rgba(0,0,0,0.04)',padding:20,marginBottom:12,display:'flex',alignItems:'flex-start',gap:16,transition:'all .2s',flexWrap:'wrap'}}>
                <div style={{flex:1,minWidth:0}}>

                  {/* Status + date */}
                  <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:10,flexWrap:'wrap'}}>
                    {h.status==='concluido'
                      ? <span style={{display:'inline-flex',alignItems:'center',gap:5,padding:'3px 10px',background:'#d1fae5',color:'#059669',borderRadius:999,fontSize:11,fontWeight:600}}>
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                          Concluído
                        </span>
                      : <span style={{display:'inline-flex',alignItems:'center',gap:5,padding:'3px 10px',background:'#fee2e2',color:'#dc2626',borderRadius:999,fontSize:11,fontWeight:600}}>
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                          Falhou
                        </span>
                    }
                    <span style={{fontSize:12,color:'#aaa'}}>{formatDate(h.date)}</span>
                  </div>

                  {/* Segmentos */}
                  <div style={{display:'flex',flexWrap:'wrap',gap:6,marginBottom:8}}>
                    {(h.segmentos||[]).map(s=>(
                      <span key={s} style={{padding:'3px 10px',background:'rgba(43,39,193,0.08)',color:'#2b27c1',borderRadius:999,fontSize:11.5,fontWeight:500}}>{s}</span>
                    ))}
                  </div>

                  {/* Details */}
                  <div style={{display:'flex',alignItems:'center',flexWrap:'wrap',gap:8,fontSize:12,color:'#888'}}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="#ccc"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg>
                    {h.localizacao}
                    <span style={{color:'#ccc'}}>·</span>
                    {(h.tamanhos||[]).join(', ')}
                    {h.status==='concluido' && <>
                      <span style={{color:'#ccc'}}>·</span>
                      <strong style={{color:'#040090'}}>{h.empresas} empresas</strong>
                      <span style={{color:'#ccc'}}>·</span>
                      <span>{h.tempo}</span>
                    </>}
                  </div>
                </div>

                {/* Actions */}
                <div style={{display:'flex',alignItems:'center',gap:8,flexShrink:0}}>
                  {h.status==='concluido' ? (
                    <>
                      <button onClick={()=>handleVerLista(h)} style={{padding:'7px 16px',background:'#2b27c1',color:'white',border:'none',borderRadius:12,fontSize:12,fontWeight:600,cursor:'pointer'}}>
                        Ver Lista
                      </button>
                      <button onClick={()=>exportarCSV(h.results||[],'leads_'+h.id+'.csv')} style={{display:'flex',alignItems:'center',gap:5,padding:'7px 14px',border:'1.5px solid #e5e5e5',color:'#555',borderRadius:12,fontSize:12,fontWeight:500,cursor:'pointer',background:'white'}}>
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        CSV
                      </button>
                    </>
                  ) : (
                    <button onClick={()=>navigate('/')} style={{display:'flex',alignItems:'center',gap:5,padding:'7px 14px',border:'1.5px solid #fed7aa',background:'#fff7ed',color:'#ea580c',borderRadius:12,fontSize:12,fontWeight:600,cursor:'pointer'}}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                      Tentar Novamente
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalH > 1 && (
          <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8}}>
            <button onClick={()=>setHistPage(p=>Math.max(1,p-1))} disabled={histPage<=1}
              style={{padding:'7px 16px',borderRadius:12,border:'1.5px solid #e5e5e5',fontSize:13,fontWeight:500,cursor:'pointer',background:'white',color:'#666',opacity:histPage<=1?.4:1}}>
              Anterior
            </button>
            {Array.from({length:totalH},(_,i)=>i+1).map(n=>(
              <button key={n} onClick={()=>setHistPage(n)}
                style={{width:36,height:36,borderRadius:12,border:'1.5px solid #e5e5e5',fontSize:13,fontWeight:500,cursor:'pointer',background:histPage===n?'#2b27c1':'white',color:histPage===n?'white':'#666'}}>
                {n}
              </button>
            ))}
            <button onClick={()=>setHistPage(p=>Math.min(totalH,p+1))} disabled={histPage>=totalH}
              style={{padding:'7px 16px',borderRadius:12,border:'1.5px solid #e5e5e5',fontSize:13,fontWeight:500,cursor:'pointer',background:'white',color:'#666',opacity:histPage>=totalH?.4:1}}>
              Próximo
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
