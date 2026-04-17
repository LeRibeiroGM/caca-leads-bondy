#!/bin/bash
# ═══════════════════════════════════════════════════════════
#  Caça-Leads Bondy — Deploy GitHub + Vercel
#  Execute: bash deploy.sh
# ═══════════════════════════════════════════════════════════

set -e

echo ""
echo "┌─────────────────────────────────────────┐"
echo "│  Caça-Leads Bondy — Deploy Automático   │"
echo "└─────────────────────────────────────────┘"
echo ""

# ── Configurações ─────────────────────────────────────────
REPO_NAME="caca-leads-bondy"
GITHUB_USER=""         # será detectado automaticamente
GITHUB_TOKEN=""        # preencha aqui ou exporte antes: export GITHUB_TOKEN=ghp_...

# Se não passou o token como variável, pede interativamente
if [ -z "$GITHUB_TOKEN" ]; then
  echo "🔑 Cole seu GitHub Personal Access Token (scope: repo):"
  read -s GITHUB_TOKEN
  echo ""
fi

# ── 1. Detecta usuário GitHub ──────────────────────────────
echo "🔍 Verificando token..."
GITHUB_USER=$(curl -s \
  -H "Authorization: Bearer $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github+json" \
  https://api.github.com/user | grep '"login"' | head -1 | cut -d'"' -f4)

if [ -z "$GITHUB_USER" ]; then
  echo "❌ Token inválido ou sem permissão. Gere um novo em:"
  echo "   https://github.com/settings/tokens/new?scopes=repo"
  exit 1
fi

echo "✅ Autenticado como: $GITHUB_USER"
echo ""

# ── 2. Cria repositório no GitHub ─────────────────────────
echo "📦 Criando repositório $REPO_NAME..."

HTTP_STATUS=$(curl -s -o /tmp/gh_response.json -w "%{http_code}" \
  -X POST \
  -H "Authorization: Bearer $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github+json" \
  https://api.github.com/user/repos \
  -d "{
    \"name\": \"$REPO_NAME\",
    \"description\": \"Caça-Leads Bondy — Sistema de busca de empresas-alvo com IA\",
    \"private\": false,
    \"auto_init\": false
  }")

if [ "$HTTP_STATUS" = "422" ]; then
  echo "⚠️  Repositório já existe — usando o existente."
elif [ "$HTTP_STATUS" != "201" ]; then
  echo "❌ Erro ao criar repositório (HTTP $HTTP_STATUS):"
  cat /tmp/gh_response.json
  exit 1
else
  echo "✅ Repositório criado: https://github.com/$GITHUB_USER/$REPO_NAME"
fi

REPO_URL="https://$GITHUB_USER:$GITHUB_TOKEN@github.com/$GITHUB_USER/$REPO_NAME.git"

# ── 3. Push do código ──────────────────────────────────────
echo ""
echo "⬆️  Fazendo push do código..."

# Verifica se já tem remote configurado
if git -C . remote get-url origin 2>/dev/null | grep -q "github.com"; then
  git -C . remote set-url origin "$REPO_URL"
else
  git -C . remote add origin "$REPO_URL" 2>/dev/null || \
  git -C . remote set-url origin "$REPO_URL"
fi

git -C . push -u origin main --force

echo "✅ Código no GitHub: https://github.com/$GITHUB_USER/$REPO_NAME"
echo ""

# ── 4. Deploy na Vercel ────────────────────────────────────
echo "🚀 Iniciando deploy na Vercel..."

# Instala Vercel CLI se não tiver
if ! command -v vercel &>/dev/null; then
  echo "   Instalando Vercel CLI..."
  npm install -g vercel --silent
fi

# Deploy não-interativo
vercel --prod \
  --yes \
  --token "" \
  --name "$REPO_NAME" \
  2>&1 | tee /tmp/vercel_output.txt

# Extrai URL do output
VERCEL_URL=$(grep -oP 'https://[^\s]+\.vercel\.app' /tmp/vercel_output.txt | tail -1)

echo ""
echo "┌─────────────────────────────────────────────────────┐"
echo "│  ✅ DEPLOY CONCLUÍDO!                               │"
echo "│                                                     │"
if [ -n "$VERCEL_URL" ]; then
echo "│  🌐 URL: $VERCEL_URL"
fi
echo "│  📦 GitHub: https://github.com/$GITHUB_USER/$REPO_NAME  │"
echo "│                                                     │"
echo "│  Próximo passo:                                     │"
echo "│  Para domínio próprio (ex: leads.bondy.com.br):    │"
echo "│  → Vercel Dashboard > Domains > Add                 │"
echo "└─────────────────────────────────────────────────────┘"
echo ""
