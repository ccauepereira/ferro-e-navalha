# AGENTS.md — Diretrizes de Desenvolvimento e Governança do Projeto

Este documento estabelece as responsabilidades da equipe, as fronteiras arquiteturais e os padrões técnicos obrigatórios do projeto **Ferro & Navalha — Sistema de Gestão de Barbearia** (IFCE — Campus Maracanaú, Programação Web I).

---

## 1. Responsabilidades da equipe

| Integrante | Escopo principal | Autoridade decisória |
| :--- | :--- | :--- |
| **Cauê** | Backend (Java 21, Spring Boot, MySQL), arquitetura do sistema, contrato da API REST, modelagem de banco de dados, regras de negócio e integração full stack. | Aprovação obrigatória para qualquer mudança em endpoints, payloads JSON, códigos HTTP, enums, regras de domínio e arquitetura de integração. |
| **Segundo integrante (Ariel)** | Front-end, experiência do usuário (UX), identidade visual, responsividade, acessibilidade e refinamento das telas em `src/html/` e `src/css/`. | Manutenção e evolução da camada visual e de interação respeitando o contrato da API e a arquitetura definida. |

### Regra de fronteira obrigatória

- **O responsável pelo front-end NÃO deve modificar o contrato da API (`docs/contrato-api.md`), os nomes/tipos de campos JSON, os enums de domínio ou a implementação futura do backend sem autorização expressa do Cauê.**
- Alterações na camada de comunicação (`src/js/api.js`, `src/js/configuracao.js`) devem ser alinhadas previamente com o Cauê.

---

## 2. Fonte única de verdade (`src/` vs `dist/`)

1. **`src/` é a única fonte de verdade:**
   - Toda alteração em HTML, CSS ou JavaScript deve ser feita exclusivamente em `src/html/`, `src/css/` e `src/js/`.
   - **Nunca edite `dist/` manualmente.** Após editar `src/`, execute sempre `node scripts/build.mjs` para regenerar `dist/index.html`, `dist/style.css`, `dist/script.js` e `dist/autocontido.html`.
2. **Isolamento de persistência:**
   - Views e Controllers **nunca** devem acessar `localStorage` diretamente para dados de negócio.
   - Toda operação de leitura/escrita passa por `FachadaBarbearia` (`src/js/servicos.js`) → `AdaptadorApi` (`src/js/api.js`).
   - Quando `CONFIGURACAO.modoApi === 'http'`, **não deve existir fallback automático** para `localStorage` em caso de falha de rede ou erro do servidor.
3. **Valores monetários:**
   - Sempre manipular e trafegar valores monetários em **centavos inteiros** (`valorCentavos`, `precoCentavos`). Converter para reais apenas na exibição e na leitura de inputs.
4. **Segurança e manipulação de DOM:**
   - **Proibido** inserir dados provenientes do usuário ou da API em `innerHTML`. Usar sempre `criarElemento()` (`document.createElement` + `textContent`).
   - Toda exportação CSV deve aplicar neutralização contra injeção de fórmulas (`=`, `+`, `-`, `@`, `\t`, `\r`).
   - Não utilizar `window.alert()` ou `window.confirm()`. Toda confirmação usa `<dialog id="modal-confirmacao">`.
5. **Clean Code e SOLID:**
   - Nomes claros em português, funções pequenas e coesas, zero código morto, zero dependências/frameworks desnecessários.

---

## 3. Regras visuais (Identidade V3)

Preservar rigorosamente a identidade visual comercial aprovada na V3:

- **Obrigatório:** navegação horizontal superior, paleta branco/off-white (`#f5f5f3`/`#ffffff`), carvão (`#252522`) e vermelho queimado (`#92372f`), tema claro como padrão e escuro opcional (`:root[data-tema="escuro"]`), tabelas limpas, formulários compactos, bordas sutis (`1px solid var(--linha)`), responsividade e foco visível para teclado.
- **Proibido:** degradês decorativos, glassmorphism (`backdrop-filter`), excesso de sombras, excesso de cards, textos promocionais, emojis na interface, animações exageradas, ícones meramente decorativos, títulos gigantes e menu lateral.

---

## 4. Fluxo de Git e testes

- Trabalhar em branches dedicadas (ex.: `refactor/frontend-v3`) preservando o histórico e as contribuições de todos os integrantes.
- Não realizar `force push`, `merge` automático na `main` ou `push` sem validação prévia.
- Não modificar o repositório acadêmico externo `web1-2026.2`.
- Antes de concluir qualquer alteração no front-end:
  1. Executar `node scripts/build.mjs`.
  2. Executar `node testes/unidade-dominio.mjs`.
  3. Executar `node testes/e2e-playwright.mjs` (validando as 7 rotas, integridade, zero erros no console e as 4 resoluções).
