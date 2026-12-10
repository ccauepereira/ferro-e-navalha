# Plano, Rastreabilidade e Resultados de Testes — Ferro & Navalha

## 1. Estratégia de testes (3 suítes automatizadas)

1. **Testes unitários de domínio, integridade de build e segurança (`testes/unidade-dominio.mjs`)**: executa os módulos reais de `src/js/` em `node:vm` validando centavos inteiros (incluindo rejeição de ponto flutuante), deduplicação de adicionais, fronteiras exatas do expediente (`08:59`, `09:00`, `20:30+30m=21:00`, `20:31+30m`) e rejeição de horários impossíveis (`09:75`, `25:00`), sobreposições/adjacências de horário, pagamentos/estornos/máquina de estados/atomicidade de `salvarNovoCliente`, referências inválidas (`clienteId`, serviço, profissional, adicional), proteção CSV contra fórmulas, detecção de `localStorage` corrompido, integridade do OpenAPI 3.1 e sincronismo exato `src/` → `dist/`.
2. **Testes de contrato HTTP real (`testes/contrato-api-http.mjs`)**: sobe um servidor HTTP local (`node:http`) e exercita `AdaptadorApiHttp` + `FachadaBarbearia` cobrindo todas as **24 operações** (14 rotas REST) e paridade estrita com `AdaptadorApiLocal`, comprovando envio de DTOs autoritativos sem `valorCentavos`/`duracaoMinutos`/`id`, retorno dos objetos/IDs do servidor, tratamento de erros `400`, `404`, `409`, `502` HTML não-JSON, `200` malformado (`RESPOSTA_INVALIDA`), `504` timeout, `503` rede offline e **zero fallback silencioso para `localStorage`**.
3. **Testes E2E em navegador real (`testes/e2e-playwright.mjs`)**: executa 17 grupos de cenários no **Chromium (Playwright)** servindo `dist/`, incluindo validação de `dist/autocontido.html`, acessibilidade por teclado e capturas reais nas 4 resoluções (`1920×1080`, `1366×768`, `768×1024`, `375×812`).

### Como executar

```bash
# 1. Recompilar dist/ a partir de src/
node scripts/build.mjs

# 2. Testes unitários de domínio, integridade de build e segurança
node testes/unidade-dominio.mjs

# 3. Testes de contrato HTTP real (servidor simulado + ausência de fallback local)
node testes/contrato-api-http.mjs

# 4. Testes E2E em Chromium (requer Node.js 20+ e Playwright)
node testes/e2e-playwright.mjs
```

---

## 2. Matriz de rastreabilidade (Requisitos × Casos de Teste)

| Requisito / Regra | Caso de Teste | Resultado |
| :--- | :--- | :---: |
| **RF01** (7 rotas SPA, Voltar/Avançar, título, rota inválida) | E2E `01`, `02` | Aprovado |
| **RF02** (Painel Início e próximos atendimentos) | E2E `01`, `14` | Aprovado |
| **RF03, RF04, RF05** (Agenda, busca, filtros, ordenação, grade, CSV, modal) | E2E `08`, `09`, `11`, `12` | Aprovado |
| **RF06, RF07, RN01, RN02** (Formulário, centavos inteiros, deduplicação e duração) | Unitário `03` + E2E `07`, `08` | Aprovado |
| **RF08, RN03, RN04** (Validação, fronteiras 09:00–21:00 e sobreposições/adjacências) | Unitário `04`, `05` + E2E `03`, `07`, `08` | Aprovado |
| **RF09–RF11, RN05, RN07, RN09** (Clientes, Serviços/Adicionais, Equipe e integridade) | Unitário `06`, `07` + E2E `04`–`06`, `09`, `10` | Aprovado |
| **RF12, RN08** (Pagamentos, estornos, bloqueios, período, resumo e CSV) | Unitário `06` + HTTP `03` + E2E `11` | Aprovado |
| **RF13** (Tema claro padrão, escuro opcional e persistência) | E2E `12` | Aprovado |
| **RNF01** (`src/` fonte única + sincronismo `dist/` + `autocontido.html`) | Unitário `01` + E2E `16` | Aprovado |
| **RNF03** (Contrato HTTP, DTOs autoritativos, falhas HTTP e zero fallback local) | HTTP `01`–`06` | Aprovado |
| **RNF04** (Zero XSS/Byte Burger, proteção CSV contra fórmulas, validação de storage) | Unitário `02`, `07` + E2E `11`, `15` | Aprovado |
| **RNF07, RNF08, RNF09** (Responsividade 4 resoluções, teclado, zero erros console) | E2E `13`–`15`, `17` | Aprovado |

---

## 3. Resultados reais da execução P3

- **Data da execução:** 09/12/2026
- **Build (`node scripts/build.mjs`):** aprovado, gerando os quatro artefatos em `dist/`.
- **Unitários e integridade (`node testes/unidade-dominio.mjs`):** **8/8 aprovados**.
- **Contrato HTTP do adaptador (`node testes/contrato-api-http.mjs`):** **9/9 aprovados**, cobrindo as 24 operações e falhas de rede sem fallback local.
- **E2E (`node testes/e2e-playwright.mjs`):** **17/17 grupos aprovados** no Chromium headless, sem erros de página; Playwright foi fornecido temporariamente fora do repositório.
- **Backend (`cd backend && ./mvnw clean verify`):** BUILD SUCCESS, **29 testes** aprovados, incluindo 6 testes HTTP, 2 arquiteturais e teste de concorrência; Checkstyle 0 violações, PMD aprovado, SpotBugs 0 achados.
- **JaCoCo:** 86,0% das linhas (1163/1352), 82,8% das instruções (5311/6413) e 50,7% dos branches (213/420). O gate de 85% em domínio/aplicação passou.
- **JAR integrado:** smoke test confirmou UI e `/api/servicos` no mesmo servidor e Chromium carregou a página sem `pageerror`.

---

## 4. Capturas de tela geradas e inspecionadas

- **1920 × 1080:** `inicio-1920x1080.png`, `agenda-1920x1080.png`, `agenda-1920x1080-escuro.png`, `agendar-1920x1080.png`, `financeiro-1920x1080.png`
- **1366 × 768:** `agenda-1366x768.png`, `clientes-1366x768.png`, `servicos-1366x768.png`, `equipe-1366x768.png`
- **768 × 1024:** `agenda-768x1024.png`, `agendar-768x1024.png`
- **375 × 812:** `inicio-375x812.png`, `agenda-375x812.png`, `agendar-375x812.png`

---

## 5. Limitações registradas

- O backend real Java 21 / Spring Boot está implementado e usa armazenamento em memória. A execução atual de `./mvnw clean verify` está documentada em [`apresentacao/08-testes.md`](apresentacao/08-testes.md); o teste de integração inicia o servidor Spring e verifica API e recursos do front-end no mesmo host. Dados são perdidos no reinício.
- Testes E2E executados em Chromium Headless; sem validação automatizada em Safari/WebKit ou leitores de tela nativos (NVDA/VoiceOver).
