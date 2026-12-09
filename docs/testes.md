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

## 3. Resultados reais da execução (pós-auditoria P1.1)

- **Data da execução:** 09/12/2026
- **Build (`node scripts/build.mjs`):** aprovado (`dist/index.html`, `dist/style.css`, `dist/script.js`, `dist/autocontido.html`)
- **Suíte 1 — `node testes/unidade-dominio.mjs`:** **8/8 aprovados**
- **Suíte 2 — `node testes/contrato-api-http.mjs`:** **9/9 aprovados**
- **Suíte 3 — `node testes/e2e-playwright.mjs` (Chromium Headless):** última execução registrada em `testes/capturas/resumo-execucao.json` com **17/17 grupos aprovados**, `0` erros no console, `0` `pageerror`, `0` overflow horizontal *(observação: nesta revisão final de P1.1, a suíte Playwright não foi re-executada por ausência do pacote `playwright` no `node_modules` local sem rede; a integridade do bundle `dist/` e todos os fluxos de domínio/API foram revalidados diretamente em Node.js).*

---

## 4. Capturas de tela geradas e inspecionadas

- **1920 × 1080:** `inicio-1920x1080.png`, `agenda-1920x1080.png`, `agenda-1920x1080-escuro.png`, `agendar-1920x1080.png`, `financeiro-1920x1080.png`
- **1366 × 768:** `agenda-1366x768.png`, `clientes-1366x768.png`, `servicos-1366x768.png`, `equipe-1366x768.png`
- **768 × 1024:** `agenda-768x1024.png`, `agendar-768x1024.png`
- **375 × 812:** `inicio-375x812.png`, `agenda-375x812.png`, `agendar-375x812.png`

---

## 5. Limitações registradas

- O backend real em Java 21 / Spring Boot / MySQL será implementado na próxima fase (P2); os testes HTTP desta fase utilizam um servidor simulado local fiel à especificação [docs/openapi.yaml](openapi.yaml).
- Testes E2E executados em Chromium Headless; sem validação automatizada em Safari/WebKit ou leitores de tela nativos (NVDA/VoiceOver).
