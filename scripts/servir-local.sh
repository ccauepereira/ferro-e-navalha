#!/usr/bin/env bash
set -euo pipefail

PORTA="${1:-8080}"
DIRETORIO_RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

node "${DIRETORIO_RAIZ}/scripts/build.mjs"

echo "Servindo Ferro & Navalha (dist/) em http://localhost:${PORTA}/#/inicio"
cd "${DIRETORIO_RAIZ}/dist"
exec python3 -m http.server "${PORTA}"
