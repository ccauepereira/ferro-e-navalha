#!/usr/bin/env bash
set -euo pipefail

PORTA="${1:-8080}"
DIRETORIO_RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

node "${DIRETORIO_RAIZ}/scripts/build.mjs"

echo "Servindo Ferro & Navalha (front-end + API) em http://localhost:${PORTA}/#/inicio"
cd "${DIRETORIO_RAIZ}/backend"
exec ./mvnw spring-boot:run "-Dspring-boot.run.arguments=--server.port=${PORTA}"
