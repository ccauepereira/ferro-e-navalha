# Ferro & Navalha — Sistema de Gestão de Barbearia

Sistema web de gestão de barbearia desenvolvido para a disciplina **Programação Web I** do **IFCE — Campus Maracanaú** (semestre 2026.2, Prof. Daniel Ferreira), evoluído incrementalmente a partir da base modular estruturada no commit `fb3eb5c` (ATT1) e integrado a um backend em **Java 21 e Spring Boot**. Nesta entrega, o backend mantém dados somente na memória do processo.

## Estrutura do repositório

O diretório `src/` é a **única fonte de verdade** do front-end. O diretório `dist/` contém apenas artefatos gerados automaticamente por `scripts/build.mjs`.

```text
byte-burger/
├── src/
│   ├── html/
│   │   ├── index.html
│   │   └── componentes/ (cabecalho, inicio, pedidos, formulario, resumo, clientes, servicos, equipe, financeiro, modal)
│   ├── css/
│   │   ├── base/ (tokens.css, reset.css, tipografia.css)
│   │   ├── layout/ (cabecalho.css, principal.css, responsividade.css)
│   │   └── componentes/ (marca, campos, seletores, botoes, mensagens, resumo, comandas, modal)
│   └── js/ (configuracao, utilitarios, calculos, validacao, fabricas, api, servicos, roteador, formulario, pedidos, resumo, modulos, principal)
├── dist/                      # Artefatos gerados automaticamente a partir de src/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── autocontido.html       # Versão autocontida de arquivo único gerada automaticamente
├── docs/                      # Documentação técnica e acadêmica
├── testes/                    # Testes estáticos, testes E2E (Playwright) e capturas
├── scripts/                   # Build determinístico (build.mjs) e servidor local
├── AGENTS.md                  # Regras de colaboração e limites da equipe
├── README.md
└── .gitignore
```

---

## Como compilar e executar

1. **Gerar `dist/` a partir de `src/` (sempre após editar qualquer arquivo em `src/`):**
   ```bash
   node scripts/build.mjs
   ```
2. **Servir o front-end integrado à API Java (recompila e sobe o Spring Boot):**
   ```bash
   ./scripts/servir-local.sh
   ```
   Acesse `http://localhost:8080/#/inicio`. O estado usa memória do processo e reiniciar o servidor apaga os registros.
3. **Versão autocontida em arquivo único:** abra `dist/autocontido.html` (gerado automaticamente por `scripts/build.mjs` a partir de `src/`, sem código duplicado mantido à mão).
4. **GitHub Pages:** publique o diretório `dist/` (ou utilize o artefato gerado); o roteamento baseado em hash (`#/inicio`, `#/agenda`, `#/agendar`, `#/clientes`, `#/servicos`, `#/equipe`, `#/financeiro`) funciona sem configuração adicional de servidor.

---

## Divisão de responsabilidades da equipe

| Integrante | Responsabilidades |
| :--- | :--- |
| **Cauê** | Backend (Java 21 / Spring Boot, armazenamento em memória nesta entrega), arquitetura geral, contrato da API, regras de negócio e integração. |
| **Segundo integrante (Ariel)** | Front-end, experiência do usuário (UX), estruturação modular em `src/html` e `src/css`, estilização visual e acessibilidade. |

Regras detalhadas de governança constam em [AGENTS.md](AGENTS.md).

---

## Requisitos acadêmicos (Programação Web I)

### a) Nome e tema do sistema

- **Nome fictício:** Ferro & Navalha — Barbearia Clássica.
- **Tema:** Sistema administrativo de recepção, agendamentos, clientes, catálogo de serviços, equipe de barbeiros e controle financeiro demonstrativo para barbearia.

### b) Tabela de adaptação dos campos (Byte Burger → Ferro & Navalha)

| Byte Burger | Elemento HTML | Regra preservada | Ferro & Navalha (`#/agendar`) | Identificador / `name` |
| :--- | :--- | :--- | :--- | :--- |
| Nome do cliente | `input type="text"` | Obrigatório | Nome do cliente | `id="nome"` / `name="nome"` |
| Telefone | `input type="tel"` | Opcional | Telefone / WhatsApp | `id="telefone"` / `name="telefone"` |
| Lanche | `select` | Obrigatório; ≥ 4 opções com `data-preco` | Serviço principal (6 serviços iniciais com `data-preco`) | `id="servico"` / `name="servico"` |
| Tamanho | `radio` | Obrigatório; `data-preco` | Categoria do profissional (Júnior, Sênior, Master) | `name="profissional"` |
| Quantidade | `input type="number"` | `min="1"`, `max="5"`, `value="1"` | Quantidade de vagas | `id="quantidade"` / `name="quantidade"` |
| Adicionais | `checkbox` | ≥ 5 opções com `data-preco` | Cuidados extras (6 adicionais iniciais com `data-preco`) | `name="adicional"` |
| Nível de pimenta | `input type="range"` | Valor exibido ao vivo (`0` a `5`) | Nível de prioridade (`0` a `5`) | `id="prioridade"` (`#valor-prioridade`) |
| Entrega | `radio` | Obrigatório | Modalidade (Na barbearia / Em domicílio) | `name="modalidade"` |
| Horário | `input type="time"` | Obrigatório | Horário desejado (`09:00` às `20:59`, acompanhado de `#data`) | `id="horario"` / `name="horario"` |
| Observações | `textarea` | Opcional | Observações de atendimento | `id="observacoes"` / `name="observacoes"` |

### c) Recursos de extensão implementados e pontuação

A contagem inclui apenas funcionalidades observáveis e testadas, usando os valores da seção 4 do enunciado.

| Recurso | Nível e pontos | Evidência | Como testar |
| :--- | :---: | :--- | :--- |
| Prévia do valor durante o preenchimento | Nível 1 — 1 | `dataset.preco` em `src/js/formulario.js` | E2E 07: selecionar serviço, categoria, adicional e quantidade; conferir total ao vivo |
| Marcar item como concluído | Nível 1 — 1 | A ação aplica `classList.toggle()` após resposta da API | E2E 12: clicar Concluir e Reabrir; conferir classe/status |
| Indicador visual variável para range | Nível 1 — 1 | `obterRotuloPrioridade()` apresenta Flexível/Padrão/Urgente; prioridade alta recebe estilo destacado no cartão | E2E 07/08: confirmar nível 0 e 5, rótulo e classe visual |
| Layout responsivo com `@media` | Nível 1 — 1 | `src/css/layout/responsividade.css` | E2E 14: conferir overflow em 1920, 1366, 768 e 375 px |
| Novos campos com novas regras de cálculo | Nível 1 — 0 | Não há regra comprovada de taxa/desconto/combo/cupom | Não há recurso a testar |
| Filtro por categoria/atributo | Nível 2 — 2 | Filtros da Agenda e Financeiro | E2E 09 e 11: escolher filtros e conferir itens exibidos |
| Busca por nome durante digitação | Nível 2 — 2 | Busca nas telas Agenda, Clientes e Serviços | E2E 04 e 09: digitar nome e conferir filtragem imediata |
| Ordenação de lista | Nível 2 — 2 | Data/hora, recentes, valor, nome e prioridade | E2E 09: ordenar por valor e nome e conferir primeiro item |
| Validações extras (telefone, expediente e data) | Nível 2 — 0 | Expediente e data futura funcionam, mas telefone não valida formato; recurso parcial não pontuado | E2E 07/08 verifica horário; teste de data passada não está automatizado |
| Tema claro/escuro persistido em `localStorage` | Nível 2 — 2 | `RepositorioPreferencias` e `aplicarTema()` | E2E 12: alternar tema, recarregar e conferir persistência |
| Painel de resumo | Nível 2 — 2 | Indicadores de operação e finanças | Abrir Início e Financeiro; E2E 11 confere métricas financeiras |
| Edição de item existente | Nível 3 — 3 | Formulário é repopulado e alterações são salvas | E2E 08: editar agendamento e conferir observações atualizadas |
| Persistência de itens em `localStorage` | Nível 3 — 0 | Não implementado; backend armazena em memória | Não há persistência após reiniciar servidor |
| Modal próprio antes de remover | Nível 3 — 3 | `<dialog id="modal-confirmacao">` | E2E 04, 11 e 12: cancelar e confirmar exclusões/estornos |

**Total comprovado: 20 pontos de extensão.** O indicador de prioridade de Ariel foi integrado ao cartão sem alterar a regra de negócio; os demais itens zerados não entram na soma. Pontos acima de 6 não elevam o teto de nota.

### d) Instruções para testar

```bash
node scripts/build.mjs
node testes/unidade-dominio.mjs
node testes/contrato-api-http.mjs
PLAYWRIGHT_PATH=/caminho/para/node_modules/playwright node testes/e2e-playwright.mjs
cd backend && ./mvnw clean verify
```

Os E2E usam um adaptador local isolado e não iniciam MySQL. O Maven inicia Spring apenas nos testes de integração; isso não é deploy.

### Autorização acadêmica: Spring Boot

O P4.4 registra a autorização do professor para Spring Boot no backend. O frontend continua em HTML, CSS e JavaScript puros, sem frameworks ou bibliotecas externas.

## Documentação técnica

- [Arquitetura do Sistema](docs/arquitetura.md)
- [Contrato Definitivo da API REST](docs/contrato-api.md) e [Especificação OpenAPI 3.1](docs/openapi.yaml)
- [Modelo de Domínio e ER conceitual](docs/modelo-dominio.md)
- [Requisitos, Regras de Negócio e Casos de Uso](docs/requisitos.md)
- [Engenharia de Software e Padrões](docs/engenharia-software.md)
- [Guia de Front-end e Identidade Visual V3](docs/frontend.md)
- [Plano e Resultados de Testes](docs/testes.md)
- [Relatório de Auditoria P1.1](docs/auditoria-p1-1.md)

---

## e) Uso de Inteligência Artificial

- **Ferramentas registradas:** Gemini via Antigravity, conforme relato anterior da equipe sobre a integração inicial; ChatGPT/Codex nas solicitações desta conversa e nesta auditoria. A menção a Gemini é um relato da equipe, não uma verificação independente do histórico da ferramenta.
- **Finalidade:** apoio a implementação e revisão incremental, leitura de requisitos, formatação, diagnóstico de testes, integração frontend/API, Git e documentação. Os alunos continuam responsáveis pelo código e pela apresentação.
- **Arquivos/trechos documentados nesta entrega:** `src/js/formulario.js` (`lerFormulario()` e `atualizarPrevia()`), `src/js/pedidos.js` (`obterRotuloPrioridade()`, `criarCartaoAgendamento()`, `atualizarResumoDom()` e `renderizar()`), `src/js/principal.js` (submit, eventos e foco), `src/html/componentes/pedidos.html`, `src/css/componentes/comandas.css`, `testes/e2e-playwright.mjs`, `README.md`, `docs/conformidade-ap04.md` e `docs/estudo/00-roteiro.md` a `13-glossario.md`; também foram atualizados `docs/apresentacao/09-git-e-automacao.md` e `10-perguntas-do-professor.md`. A contribuição de prioridade de Ariel do commit `13fd8c0` foi adaptada ao cartão atual e testada. Os arquivos `dist/` foram regenerados pelo build e não editados como fonte. O histórico de P1/P2/P3 permanece preservado; não atribuímos automaticamente cada alteração histórica a uma ferramenta ou pessoa.
- **Exemplos de prompts/instruções fornecidos ao Codex:** pedido para estabelecer formatação Java compacta e configurar/documentar Checkstyle; pedido para continuar P2, implementar requisitos e verificar Maven/testes; pedido de auditoria AP04 baseada no PDF, incluindo RF04/RF07, README, matriz e declaração de IA; pedido P4.4 com autorização do Spring Boot, correção RF05, estudo de código, preservação do Ariel e integração Git. Os textos integrais permanecem no histórico da conversa/anexos; o PDF é fonte dos critérios, não uma instrução atribuída ao professor além da autorização registrada em P4.4.
- **Alterações/aprendizados individuais:** o Git mostra commits atribuídos a Ariel e Cauê, mas não registra quais linhas cada aluno alterou manualmente nem o que aprendeu. Não atribuímos mudanças ou aprendizados individuais sem evidência. Cada participante deve completar seu relato e confirmar que consegue explicar as funções relevantes antes da apresentação.

A [matriz de conformidade AP04](docs/conformidade-ap04.md) relaciona cada requisito, evidência, teste e status. A trilha para explicar e alterar o código está em [docs/estudo](docs/estudo/00-roteiro.md). O PDF fornece os critérios acadêmicos; decisões posteriores, como autorização para Spring Boot, estão identificadas como decisões do P4.4.
