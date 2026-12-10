# Desenvolvimento Web na prática

## HTML e CSS

A entrada é `src/html/index.html`; `scripts/build.mjs` injeta componentes HTML, junta CSS e JS modulares em `dist/`. Não editar `dist/` à mão. As telas têm `section`, headings, labels ligados a controls, `fieldset/legend`, saída dinâmica e `aria-live`. Agendamento é um `<article>` por item em `#lista-reservas`, montado em JS. O cabeçalho `agenda-colunas` mantém a grade tabular visual sem transformar cada reserva numa tabela inacessível.

`src/css/base/tokens.css` define variáveis do tema claro/escuro; layouts e componentes são separados por pastas. `comandas.css` define as colunas do artigo e `@media` ajusta as telas. `overflow-x:auto` mantém a largura útil de colunas da agenda em viewport estreito sem overflow do documento.

## DOM seguro

- `document.querySelectorAll()` retorna NodeList dos radios/checkboxes marcados e elementos do resumo.
- `document.createElement()` cria artigo, células, botões e erros; `criarElemento()` atribui texto com `textContent`.
- `appendChild()` monta a árvore por elemento.
- `element.dataset.preco` lê preço da opção/radio/checkbox para prévia; no `<article>`, `dataset.subtotalCentavos` guarda total autorizado pelo servidor.
- `classList.toggle('concluido', condição)` reconstrói visualização de conclusão após a resposta da API.
- Não há `innerHTML`, handlers inline, `alert/confirm/prompt` ou frameworks no frontend.

## Eventos e navegação

`addEventListener` conecta `submit`, `input`, `change` e cliques no controlador. Eventos delegados ficam no container da lista: cartões/botões são recriados, mas o listener permanece. Form submit usa `preventDefault` para não recarregar. `RoteadorHash` usa hashchange e atributos de rota para as telas.

## Async, Fetch e HTTP

`FachadaBarbearia` chama adapter abstrato. `AdaptadorApiHttp.requisitar` usa Fetch API e retorna Promise; `await` pausa a continuação assíncrona sem bloquear o browser. `JSON.stringify` converte DTO JavaScript para JSON; `JSON.parse` interpreta resposta. `AbortController` permite timeout.

Fluxo de falha: resposta HTTP não-2xx → corpo JSON reconhecido como `ErroAplicacao`; timeout vira 504; rede vira 503; controlador mostra notificação. Não há fallback silencioso para storage local em modo HTTP. Ver E2E/contrato HTTP, não deduzir comportamento só por olhar `fetch`.

## API REST que o frontend chama

- GET lista/consulta; POST cria; PUT atualiza recurso; PATCH muda status; DELETE remove.
- 200 sucesso de consulta/atualização, 201 criação, 204 exclusão sem corpo, 400 validação, 404 ausente, 409 conflito/integridade, 500 falha interna; 503/504 são traduções do adapter para rede/timeout.
- `docs/openapi.yaml` é o contrato versionado. A response pode conter preço/duração finais. O request de agendamento deliberadamente não transmite preço calculado no browser.

## localStorage

Preferência de tema é UX local e persiste no browser. O adapter local de desenvolvimento pode usar armazenamento local para estado de testes; o fluxo integrado usa memória no backend. Isso não significa que agendamentos estejam persistidos pelo backend nem que devam sobreviver ao restart.

## Fluxo para praticar

1. Abra `formulario.html`, localize campo select e radio.
2. Veja `ViewFormularioAgendamento.lerFormulario`.
3. No E2E 07, siga a prévia; depois confira `SerializadorDtoHttp.agendamento` no Network.
4. Veja endpoint `POST` no `AgendamentoController` e compare request com response.
5. Consulte [`04-fluxos-da-aplicacao.md`](04-fluxos-da-aplicacao.md) para percorrer o retorno.
