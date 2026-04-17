/**
 * Caça-Leads API Service
 * Scenario 1 (busca):     https://hook.us2.make.com/tl92tuya646d3x1r3gu6kc6lrg90917l
 * Scenario 2 (histórico): https://hook.us2.make.com/eorxtocewl139jaly2wcj8ubahpvcela
 * Planilha:               https://docs.google.com/spreadsheets/d/1KHqeKZiOoSon-4g00USz-FCQ9M8uKOlzzlmsoWEGx6M
 */

const WEBHOOK_BUSCA     = 'https://hook.us2.make.com/tl92tuya646d3x1r3gu6kc6lrg90917l'
const WEBHOOK_HISTORICO = 'https://hook.us2.make.com/eorxtocewl139jaly2wcj8ubahpvcela'
const SPREADSHEET_ID    = '1KHqeKZiOoSon-4g00USz-FCQ9M8uKOlzzlmsoWEGx6M'

// ─── Busca principal ──────────────────────────────────────────────────────────
export async function buscarEmpresas({ segmentos, tamanhos, localizacao }) {
  const response = await fetch(WEBHOOK_BUSCA, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      segments:       segmentos,
      sizes:          tamanhos,
      locations:      Array.isArray(localizacao) ? localizacao : [localizacao],
      spreadsheet_id: SPREADSHEET_ID,
    }),
    signal: AbortSignal.timeout(180_000),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.detail || err.message || `Erro ${response.status}`)
  }

  const data = await response.json()
  return normalizeResponse(data, segmentos, localizacao)
}

// ─── Histórico ────────────────────────────────────────────────────────────────
export async function buscarHistorico() {
  const response = await fetch(WEBHOOK_HISTORICO, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'list' }),
    signal: AbortSignal.timeout(30_000),
  })

  if (!response.ok) throw new Error(`Histórico: erro ${response.status}`)

  const data = await response.json()
  return normalizeHistorico(data)
}

// ─── Normalização ─────────────────────────────────────────────────────────────
function normalizeResponse(data, segmentos, localizacao) {
  let empresas = []
  if (Array.isArray(data))                              empresas = data
  else if (data.empresas && Array.isArray(data.empresas)) empresas = data.empresas
  else if (data.array   && Array.isArray(data.array))   empresas = data.array

  const locLabel = Array.isArray(localizacao) ? localizacao.join(', ') : localizacao

  return {
    total:          empresas.length,
    tempo_segundos: data.tempo_segundos || 0,
    segmentos:      data.segmentos      || segmentos,
    localizacao:    data.localizacao    || locLabel,
    status:         data.status         || 'concluido',
    empresas:       empresas.map((e, i) => normalizeEmpresa(e, i)).filter(Boolean),
  }
}

function normalizeEmpresa(e, index) {
  if (typeof e === 'string') { try { e = JSON.parse(e) } catch { return null } }
  if (!e || !e.nome) return null
  return {
    id:         String(e.id || index + 1),
    nome:       e.nome        || '—',
    localizacao:e.localizacao || '—',
    tamanho:    e.num_funcionarios || '—',
    segmento:   e.setor       || '—',
    descricao:  e.descricao   || '',
    site:       e.site_url    || null,
    linkedin:   e.linkedin_url|| null,
    matchScore: e.match_score || 0,
  }
}

function normalizeHistorico(data) {
  const rows = data?.values || data?.body?.values || []
  return rows.map((row, i) => ({
    id:         String(i + 1),
    date:       row[0] || new Date().toISOString(),
    segmentos:  (row[1] || '').split(',').map(s => s.trim()).filter(Boolean),
    tamanhos:   (row[2] || '').split(',').map(s => s.trim()).filter(Boolean),
    localizacao: row[3] || 'Brasil todo',
    status:     row[6] === 'concluido' ? 'concluido' : 'falhou',
    empresas:   parseInt(row[4]) || 0,
    tempo:      row[5] ? `${row[5]}s` : '—',
    results:    [],
  }))
}

// ─── Export CSV ───────────────────────────────────────────────────────────────
export function exportarCSV(empresas, filename = 'leads.csv') {
  const headers = ['Nome','Localização','Tamanho','Segmento','Descrição','Site','LinkedIn','Score']
  const rows = empresas.map(e => [
    e.nome, e.localizacao, e.tamanho, e.segmento,
    `"${(e.descricao||'').replace(/"/g,'""')}"`,
    e.site||'', e.linkedin||'', e.matchScore||0,
  ])
  const csv  = [headers,...rows].map(r=>r.join(',')).join('\n')
  const blob = new Blob(['\ufeff'+csv], {type:'text/csv;charset=utf-8;'})
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href=url; a.download=filename; a.click()
  URL.revokeObjectURL(url)
}
