#!/usr/bin/env bash
# Confere que a branch de épico atual não leva nada da coordenação para o PR do marlonwlv/nod.
# Uso: coordenacao/checar-vazamento.sh [caminho do clone de trabalho]   (padrão: diretório atual)
set -euo pipefail

clone="${1:-.}"
cd "$clone"

branch="$(git rev-parse --abbrev-ref HEAD)"
if [[ "$branch" == "frente/coordenacao-epicos" ]]; then
  echo "Esta é a branch de coordenação: nada a checar." >&2
  exit 0
fi

base="$(git merge-base HEAD upstream/main 2>/dev/null || true)"
if [[ -z "$base" ]]; then
  echo "Sem merge-base com upstream/main. Rode: git fetch upstream main" >&2
  exit 2
fi

proibidos='^(coordenacao/|GEMINI\.md$|\.gemini/|\.claude/skills/coordenacao-freela/)'
vazou="$(git diff --name-only "$base" HEAD | grep -E "$proibidos" || true)"

if [[ -n "$vazou" ]]; then
  echo "VAZAMENTO em $branch: estes arquivos são da coordenação e não podem ir para o PR:" >&2
  echo "$vazou" >&2
  exit 1
fi
echo "ok: $branch não leva arquivos da coordenação."
