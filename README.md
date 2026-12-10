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

### c) Funcionalidades extras implementadas (conforme referência da disciplina)

> Os níveis abaixo refletem estritamente os itens documentados no enunciado original registrado no repositório, sem invenção de critérios adicionais.

| Funcionalidade extra | Nível | Implementação atual |
| :--- | :---: | :--- |
| Valor exibido em tempo real durante o preenchimento do formulário | Nível 1 | `#valor-tempo-real` (em `src/html/componentes/resumo.html`) e `#fim-previsto` |
| Layout responsivo com `@media` | Nível 1 | `src/css/layout/responsividade.css` cobrindo `1920px`, `1366px`, `768px` e `375px` |
| Marcar atendimento como concluído / alterar situação | Nível 1 | Ações `Concluir`, `Reabrir`, `Cancelar` e `Reativar` na Agenda e em Início |
| Alternância entre tema claro e escuro com persistência local | Nível 2 | `#btn-tema` alternando `:root[data-tema="escuro"]` (claro padrão) via `RepositorioPreferencias` |
| Busca instantânea enquanto o usuário digita (`input`) | Nível 2 | `#busca-cliente` na Agenda, `#busca-cadastro` em Clientes e `#busca-servico` em Serviços |
| Filtros da lista por categoria/atributo | Nível 2 | Filtros por profissional, modalidade, situação e data na Agenda; período e forma no Financeiro |
| Ordenação da lista | Nível 2 | `#ordenar-lista` com padrão GoF Strategy (`horario`, `recente`, `valor`, `nome`, `prioridade`) |
| Painel de resumo operacional e financeiro | Nível 2 | Métricas em `#/inicio` e `#/financeiro` |
| Modal de confirmação própria antes de exclusões e estornos | Nível 3 | `<dialog id="modal-confirmacao">` em `src/html/componentes/modal.html` (sem `confirm()`) |

### d) Instruções para testar

```bash
# Recompilar dist/ a partir de src/
node scripts/build.mjs

# Executar testes estáticos, de arquitetura modular e de contrato
node testes/unidade-dominio.mjs

# Executar testes E2E em navegador Chromium via Playwright
node testes/e2e-playwright.mjs
```

---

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

## e) Registro de uso de Inteligência Artificial

- **a) Ferramentas utilizadas:** assistente de codificação baseado em LLM (Antigravity / Gemini).
- **b) Finalidade de uso:** auditoria do commit `fb3eb5c` (ATT1), classificação arquivo a arquivo das contribuições do Ariel, refatoração incremental dos módulos em `src/html/`, `src/css/` e `src/js/` tomando a V3 como referência visual/funcional, criação do gerador determinístico `scripts/build.mjs` para `dist/`, documentação em `docs/` e execução de testes automatizados com Playwright.
- **c) Partes criadas ou modificadas com apoio de IA:** refatoração incremental de `src/html/*`, `src/css/*` e `src/js/*`; geração de `dist/*` via `scripts/build.mjs`; documentação em `README.md`, `AGENTS.md` e `docs/*.md`; suítes de testes em `testes/`.
- **d) Principais direcionamentos utilizados:** preservação integral da arquitetura modular criada pelo Ariel em `src/`, eliminação do código legado Byte Burger em `src/js/`, adoção da identidade visual V3, preparação da camada `AdaptadorApiHttp` sem fallback silencioso para `localStorage`, e garantia de que `dist/` seja sempre derivado de `src/`.
- **e) Revisão, validação e aprendizado da equipe:** o processo de refatoração manteve a autoria e o histórico do repositório, substituiu acoplamentos do DOM por camadas coesas e validou todas as 7 rotas, regras de negócio e resoluções em navegador real.
