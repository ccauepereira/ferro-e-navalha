# 8. Testes e evidências

## Suítes existentes

| Camada | Local | O que verifica |
| --- | --- | --- |
| Front-end unitário/integridade | `testes/unidade-dominio.mjs` | regras legadas locais usadas no modo isolado, build fonte/dist, segurança estática e OpenAPI. |
| Contrato do adaptador HTTP | `testes/contrato-api-http.mjs` | 24 métodos, payloads/serialização, erros, timeout, rede offline sem fallback e paridade de interface. |
| E2E navegador | `testes/e2e-playwright.mjs` | interação das sete rotas, acessibilidade/responsividade e cenários visuais em Chromium. O servidor descartável seleciona o adaptador local para isolar esses cenários; o modo integrado HTTP é validado no teste Java Spring. |
| Unitários Java | `backend/src/test/java` | value objects, snapshots, sincronização, erros e arquitetura. |
| HTTP Java | `ApiHttpIntegrationTest` | sobe Spring em porta aleatória e executa operações REST reais, status/JSON, validação e recursos estáticos do mesmo host. |
| Concorrência | teste HTTP e `SincronizadorOperacoesCriticasTest` | uma de duas criações conflitantes vence; operações protegidas pelo lock ficam serializadas. |
| Arquitetura | `ArquiteturaModularTest` | regras ArchUnit impedem dependências entre módulos e violações de fronteira definidas no teste. |

## Comando completo

Na raiz do repositório, gere primeiro o artefato do front-end, depois execute Node e Maven:

```bash
node scripts/build.mjs
node testes/unidade-dominio.mjs
node testes/contrato-api-http.mjs
node testes/e2e-playwright.mjs
cd backend
./mvnw clean verify
```

O E2E exige o pacote Playwright e navegador Chromium no ambiente; o POM não adiciona dependência Node.
JaCoCo gera `backend/target/site/jacoco/index.html` e `jacoco.xml`. A métrica de cobertura é uma
medida de execução de linhas/instruções/branches e não prova que cada comportamento esteja correto.

## Evidências desta execução

Resultados desta execução P3. A instalação temporária do Playwright ficou em `/tmp` e não foi gravada
como dependência do projeto.

- Build front-end: executado.
- Unitários e integridade: 8/8 passaram.
- Contrato HTTP front-end: 9/9 passaram.
- E2E Playwright: **17/17 grupos passaram**, em Chromium headless.
- `./mvnw clean verify`: **BUILD SUCCESS**, 29 testes Java passaram, 0 falhas, 0 erros, 0 ignorados.
- Teste HTTP Spring: **6 testes passaram**, incluindo front-end/recursos estáticos e API no mesmo servidor.
- Testes de arquitetura: **2 passaram**; teste concorrente de agendamento também passou.
- Checkstyle: 0 violações; PMD: passou; SpotBugs: 0 defeitos/erros/avisos.
- JaCoCo total: **86,0% linhas (1163/1352)**, **82,8% instruções (5311/6413)** e
  **50,7% branches (213/420)**. O gate de 85% para domínio/aplicação foi aprovado.
- Build Maven copiou os quatro recursos de `dist/` para `target/classes/static`; o teste HTTP confirmou
  `GET /`, `/script.js` e `/style.css` com `200`, além de confirmar a configuração HTTP do bundle.
- Smoke test adicional do JAR empacotado na porta 8092: página, JavaScript e `/api/servicos` responderam
  `200`; o Chromium carregou a UI integrada e consultou a API, sem erros de página.
