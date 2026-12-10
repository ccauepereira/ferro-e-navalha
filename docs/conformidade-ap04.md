# Auditoria de conformidade AP04

**Fonte acadêmica:** `Projeto_Final-1.pdf`, do professor Daniel Ferreira, páginas 1–4. O PDF é usado como fonte dos critérios acadêmicos; decisões posteriores não são atribuídas ao enunciado. O P4.4 fornecido pelo usuário registra a autorização expressa do professor para Spring Boot no backend. Nenhum MySQL ou deploy foi iniciado.

**Escala:** ATENDIDO = evidência suficiente no código e/ou teste; PARCIAL = existe, mas diverge de parte do requisito ou não há comprovação completa; NÃO ATENDIDO = ausente. Linhas abaixo são do estado auditado após as alterações desta rodada.

## Matriz

| Requisito | Evidência no código | Arquivo e linha | Teste | Status |
| :--- | :--- | :--- | :--- | :---: |
| Campo 1 — nome (`input text`, obrigatório) | Controle, label associado e `required` | `src/html/componentes/formulario.html:23–25` | E2E 03, 07 | ATENDIDO |
| Campo 2 — telefone (`input tel`, opcional) | Controle tipo `tel`, não obrigatório | `src/html/componentes/formulario.html:28–30` | E2E 04, 07 | ATENDIDO |
| Campo 3 — lanche equivalente (`select`, obrigatório, ≥4 opções com `data-preco`) | Serviço é select obrigatório; opções dinâmicas incluem `dataset.preco`; catálogo inicial tem seis serviços | `src/html/componentes/formulario.html:42–47`; `src/js/formulario.js:37–52` | E2E 06, 07 | ATENDIDO |
| Campo 4 — tamanho equivalente (`radio`, obrigatório, `data-preco`) | Categoria do profissional gera radios obrigatórios e preço por opção | `src/html/componentes/formulario.html:50–54`; `src/js/formulario.js:7–23` | E2E 07 | ATENDIDO |
| Campo 5 — quantidade (`number`, min, max, valor inicial) | `min=1`, `max=5`, `value=1`; regra também validada no domínio | `src/html/componentes/formulario.html:70–75`; `src/js/validacao.js:69–70` | E2E 07; unidade 03, 06 | ATENDIDO |
| Campo 6 — adicionais (`checkbox`, ≥5 opções com `data-preco`) | Opções dinâmicas recebem `dataset.preco`; catálogo inicial contém seis | `src/html/componentes/formulario.html:64–68`; `src/js/formulario.js:73–97` | E2E 07 | ATENDIDO |
| Campo 7 — nível de pimenta equivalente (`range`, valor ao vivo) | Range de prioridade 0–5; output atualizado no evento de formulário | `src/html/componentes/formulario.html:77–82`; `src/js/formulario.js:168–181`; `src/js/principal.js:253–254` | E2E 07 | ATENDIDO |
| Campo 8 — entrega equivalente (`radio`, obrigatório) | Modalidade possui duas opções obrigatórias | `src/html/componentes/formulario.html:89–102` | E2E 07, 08 | ATENDIDO |
| Campo 9 — horário (`time`, obrigatório) | Horário obrigatório com faixa visual 09:00–20:59 e validação de expediente | `src/html/componentes/formulario.html:104–114`; `src/js/validacao.js:85–92` | E2E 07, 08; unidade 04 | ATENDIDO |
| Campo 10 — observações (`textarea`, opcional) | Área opcional com limite de texto | `src/html/componentes/formulario.html:117–121` | E2E 07, 08 | ATENDIDO |
| RF01 — exibir e atualizar valor do range | `output` recebe prioridade a cada atualização | `src/js/formulario.js:168–170`; `src/js/principal.js:253–254` | E2E 07 | ATENDIDO |
| RF02 — ler formulário sem reload; radios e checkboxes com `querySelectorAll()` | Submit lê dados do formulário; grupos selecionados são consultados no DOM | `src/js/formulario.js:100–119` | E2E 07, 08 | ATENDIDO |
| RF03 — validar obrigatórios, uma mensagem por problema, classe de erro, sem item inválido e limpar erros anteriores | Validação agrega problemas; exibição cria elementos e marca campos; limpeza remove avisos e classes antes de nova tentativa | `src/js/validacao.js:100–118, 260–315`; `src/js/principal.js:234–250` | E2E 03, 07, 08; unidade 04–07 | ATENDIDO |
| RF04 — somar `dataset.preco` do select, radio e checkboxes vezes quantidade | Prévia usa os três grupos DOM e `calcularSubtotal`; DTO enviado não fornece preço calculado, mantendo a API autoritativa | `src/js/formulario.js:168–181`; `src/js/api.js:349–380` | E2E 07; HTTP 03, 05 | ATENDIDO |
| RF05 — criar cartão elemento a elemento, `createElement`, `textContent`, `appendChild`, `data-*`; extras/observações condicionais | Cada agendamento é um `<article>` criado por DOM seguro; o subtotal fica em `data-*`; campos opcionais são acrescentados somente quando preenchidos | `src/js/pedidos.js:76–137`; `src/js/utilitarios.js:18–32`; `src/html/componentes/pedidos.html:54–68` | E2E 07–12 | ATENDIDO |
| RF06 — botão remove item da lista | Ação de exclusão chama API e a renderização remove a linha; confirmação é própria | `src/js/principal.js:301–355`; `src/js/pedidos.js:170–185` | E2E 04, 12 | ATENDIDO |
| RF07 — contador e total geral consultando DOM; mensagem própria se vazia | Linhas expõem subtotal autorizado pelo backend; resumo soma as linhas via `querySelectorAll`; estado vazio tem mensagem específica | `src/js/pedidos.js:76–79, 142–193`; `src/html/componentes/pedidos.html:60–70` | E2E 07, 09, 12 | ATENDIDO |
| RF08 — após envio válido limpar formulário, restaurar range e focar primeiro campo | `limpar()` reseta formulário/range e submit foca o campo de nome sem trocar de rota | `src/js/formulario.js:155–165`; `src/js/principal.js:232–249` | E2E 07, 08 | ATENDIDO |
| Restrição — não usar `innerHTML` para cartão/mensagem | Código-fonte do frontend não usa `innerHTML`; teste estático bloqueia esse padrão | `src/js/pedidos.js:76–146`; `src/js/validacao.js:275–315`; `testes/unidade-dominio.mjs:100–103` | Unidade 02 | ATENDIDO |
| Restrição — não usar `alert`, `prompt` ou `confirm` | Nenhuma dessas APIs é usada; modal é `<dialog>` próprio | `src/js/principal.js`; `src/js/pedidos.js:20–50`; `src/html/componentes/modal.html` | Unidade 02; E2E 04, 11–13 | ATENDIDO |
| Restrição — sem atributos inline de evento; usar `addEventListener` | HTML não contém atributos inline; eventos são ligados no JavaScript | `src/js/principal.js:195–305`; `src/js/pedidos.js:20–50` | Unidade 02; E2E 01–17 | ATENDIDO |
| Restrição — sem jQuery, Bootstrap ou frameworks/bibliotecas frontend | HTML/CSS/JS nativos; build modular próprio. Não foi encontrado import/uso de framework no frontend | `src/html/index.html:1–11`; `scripts/build.mjs` | Unidade 02; E2E 01–17 | ATENDIDO |
| Uso de `querySelectorAll()` em contexto de leitura | Lê radios e checkboxes selecionados do formulário e percorre elementos para o resumo DOM | `src/js/formulario.js:100–116, 175–177`; `src/js/pedidos.js:151–154` | E2E 07, 09 | ATENDIDO |
| Uso de `createElement()` em contexto requerido | Cria a árvore de linha da agenda e mensagens de validação sem HTML injetado | `src/js/pedidos.js:76–146`; `src/js/validacao.js:288–315`; `src/js/utilitarios.js:18–32` | Unidade 02; E2E 03, 07 | ATENDIDO |
| Uso de `textContent` em contexto requerido | Escreve texto das mensagens e elementos da agenda com API textual segura | `src/js/validacao.js:288–315`; `src/js/pedidos.js:151–154`; `src/js/utilitarios.js:18–32` | Unidade 02; E2E 03, 07 | ATENDIDO |
| Uso de `appendChild()` em contexto requerido | Acrescenta todos os campos e controles do `<article>` por DOM | `src/js/pedidos.js:83–135` | E2E 07–12 | ATENDIDO |
| Uso de `classList.toggle()` no controle de conclusão | A linha da agenda recebe/remover classe conforme status devolvido pela API após ação Concluir/Reabrir | `src/js/pedidos.js:76–79`; `src/js/principal.js:301–326` | E2E 12 | ATENDIDO |
| Uso de `addEventListener()` sem handlers inline | Eventos de formulário, busca, conclusão e remoção são conectados no controlador | `src/js/principal.js:195–305` | Unidade 02; E2E 01–17 | ATENDIDO |
| Extensão L1 — prévia de valor durante edição | Prévia usa preços do DOM e é atualizada em `input`/`change` | `src/js/formulario.js:168–181`; `src/js/principal.js:253–254` | E2E 07 | ATENDIDO — 1 ponto |
| Extensão L1 — botão concluir com `classList.toggle()` | Status persiste na API; classe acompanha o status renderizado | `src/js/principal.js:301–326`; `src/js/pedidos.js:76–79` | E2E 12 | ATENDIDO — 1 ponto |
| Extensão L1 — indicador visual no cartão conforme range | Rótulos Flexível/Padrão/Urgente e estilo destacado para prioridade alta | `src/js/pedidos.js:47–53, 91–95`; `src/css/componentes/comandas.css:110–126` | E2E 07/08 — níveis 0 e 5, texto e classe visual | ATENDIDO — 1 ponto |
| Extensão L1 — responsividade com `@media` | Regras responsivas e capturas/checagem de overflow em quatro tamanhos | `src/css/layout/responsividade.css:1–20`; `testes/e2e-playwright.mjs:617–667` | E2E 14 | ATENDIDO — 1 ponto |
| Extensão L1 — novo campo com nova regra de cálculo | Campos adicionais não comprovam regra de taxa, desconto, combo ou cupom | `src/html/componentes/formulario.html:20–121`; `src/js/formulario.js` | Sem teste de regra extra | NÃO ATENDIDO — 0 ponto |
| Extensão L2 — filtro de lista | Agenda e Financeiro filtram por atributos | `src/js/pedidos.js:165–185`; `src/js/modulos.js:190–230` | E2E 09, 11 | ATENDIDO — 2 pontos |
| Extensão L2 — busca de nome via evento `input` | Busca re-renderiza enquanto digita | `src/js/principal.js:271–275, 382` | E2E 09 | ATENDIDO — 2 pontos |
| Extensão L2 — ordenação de lista | Estratégias de ordenação por horário, recente, valor, nome e prioridade | `src/js/pedidos.js:1–65`; `src/js/servicos.js:1–30` | E2E 09 | ATENDIDO — 2 pontos |
| Extensão L2 — validações extras (telefone/formato, horário, date) | Data passada e limite de expediente são validados; telefone só possui limite de tamanho, então o item está parcialmente implementado | `src/js/validacao.js:6–16, 64–92` | E2E 07, 08; unidade 04 | PARCIAL — 0 ponto creditado |
| Extensão L2 — alternância de tema com persistência | Tema salvo no armazenamento local de preferências | `src/js/api.js:96–115`; `src/js/principal.js:70–75, 208–215` | E2E 12 | ATENDIDO — 2 pontos |
| Extensão L2 — painel de resumo | Métricas de operação e finanças | `src/js/resumo.js:1–80`; `src/html/componentes/inicio.html`; `src/html/componentes/financeiro.html` | E2E 11 | ATENDIDO — 2 pontos |
| Extensão L3 — edição de item existente | Carrega valores no formulário e atualiza via API | `src/js/formulario.js:123–153`; `src/js/principal.js:301–318` | E2E 08 | ATENDIDO — 3 pontos |
| Extensão L3 — itens persistidos em `localStorage` | Itens do backend são mantidos em memória, não em `localStorage` | `backend/src/main/java`; `src/js/api.js:349–380` | E2E 12 confirma dados só durante servidor de teste; sem persistência após reinício | NÃO ATENDIDO — 0 ponto |
| Extensão L3 — modal próprio antes de remover | `<dialog>` gerenciado pelo DOM antes de excluir/estornar | `src/html/componentes/modal.html`; `src/js/pedidos.js:20–50` | E2E 04, 11–13 | ATENDIDO — 3 pontos |
| Soma de extensão | Soma apenas recursos completos e comprovados: 1+1+1+1+2+2+2+2+2+3+3 | Tabela acima | E2E 07–14 e inspeção das regras | ATENDIDO — 20 pontos |
| Entrega — `index.html` | Entrada fonte HTML | `src/html/index.html:1–11`; saída `dist/index.html` | Unidade 01; E2E 16 | ATENDIDO |
| Entrega — `style.css` | CSS fonte modular gera stylesheet consolidada | `src/css/`; `scripts/build.mjs`; `dist/style.css` | Unidade 01; E2E 14, 16 | ATENDIDO |
| Entrega — `script.js` | JS fonte modular gera script consolidado | `src/js/`; `scripts/build.mjs`; `dist/script.js` | Unidade 01; E2E 16, 17 | ATENDIDO |
| Entrega — nome/tema e tabela dos dez campos no README | Seções a/b contém identidade e equivalência | `README.md:62–82` | Inspeção documental | ATENDIDO |
| Entrega — recursos, soma e teste de cada recurso | README lista recursos, pontos, evidências e comandos de execução; nem todo item zerado tem teste automatizado | `README.md:84–130` | Unidade, HTTP, E2E e Maven descritos | PARCIAL |
| Entrega — declaração de IA com ferramentas, finalidade, arquivos/funções, prompts e alterações/aprendizados | Declaração separa fatos evidenciados de relatos individuais ainda não fornecidos | `README.md:128–136` | Inspeção documental; relato individual não tem teste | PARCIAL |
| Seção 6 — autoria e aprendizado individual | O Git não prova quais linhas foram alteradas manualmente nem o aprendizado de cada estudante; README solicita completar os relatos | `README.md:132–136` | Confirmação pelos integrantes na apresentação | PARCIAL |
| Seção 7 — demonstração e capacidade de explicar o código | Critério oral não é verificável em arquivos; apresentação ainda pendente | README, apresentação oral | Apresentação do grupo | PARCIAL |
| Critério de avaliação — requisitos básicos (4,0) | Dez campos e RF01–RF08 implementados, incluindo cartão semântico | Linhas de evidência RF01–RF08 acima | E2E 03, 07–12; unidade 02–08 | ATENDIDO |
| Critério de avaliação — extensões (3,0) | 20 pontos comprovados, incluindo recursos de nível 1, 2 e 3 | Tabela de extensões acima | E2E 07–14 | ATENDIDO |
| Critério de avaliação — HTML semântico/acessível e CSS (1,0) | Labels, headings, `section`, fieldsets, output/live regions, `article` por agendamento e CSS organizado | `src/html/index.html:13–30`; `src/html/componentes/formulario.html`; `src/js/pedidos.js:76–137`; `src/css/` | E2E 13–14 | ATENDIDO |
| Critério de avaliação — JavaScript organizado e sem repetição (0,5) | Código modular por domínio/visão e testes de integridade; julgamento de qualidade é parcialmente subjetivo | `src/js/` | Unidade 01–08; E2E 01–17 | PARCIAL |
| Critério de avaliação — README completo e IA (0,5) | README inclui tema, dez campos, extensão/pontuação, comandos e declaração de IA; relatos pessoais ainda requerem confirmação | `README.md:62–136` | Inspeção documental | PARCIAL |
| Critério de avaliação — apresentação (1,0) | Não avaliável por inspeção do repositório | Seção 7 do PDF | Demonstração oral futura | PARCIAL |
| Autorização de framework no backend | O P4.4 registra autorização expressa do professor para Spring Boot; o frontend segue sem framework | `backend/pom.xml:7–40`; decisão registrada em `README.md:119–121` | Confirmação documental no P4.4 | ATENDIDO |

## Resultado da auditoria

- Os dez tipos de campo estão presentes, mantendo seus elementos e regras essenciais.
- RF02, RF04, RF07 e RF08 foram ajustados nesta rodada; os testes E2E exercitam formulário, preço ao vivo, foco/reset e total derivado das linhas da agenda.
- RF05 está **ATENDIDO**: cada agendamento agora é um `article` semântico, construído por DOM seguro e estilizado em uma grade que mantém a apresentação tabular V3.
- A pontuação de extensão comprovável é **20 pontos**: o indicador de prioridade existente no commit do Ariel foi adaptado à agenda integrada e coberto por E2E; os recursos ausentes/insuficientes continuam marcados com zero.
- Spring Boot no backend está autorizado pelo professor segundo a decisão P4.4; a ausência de frameworks no frontend foi verificada separadamente.
- A declaração de IA não inventa contribuições nem aprendizados. Os integrantes ainda precisam registrar e confirmar suas revisões/aprendizados individuais e demonstrar domínio na apresentação.
