# Exercícios de alterações ao vivo

**Não aplique estes exercícios na branch de entrega.** Use clone/branch descartável, rode os testes e descarte o clone. Enunciados sem solução; use o gabarito de [`12-gabarito.md`](12-gabarito.md) somente depois de tentar.

| # | Enunciado da mudança | Arquivos e conceitos | Dificuldade | Critério de sucesso |
| :---: | :--- | :--- | :---: | :--- |
| 1 | Mudar abertura/fechamento de expediente mantendo horário de UI, validação, slots e testes coerentes. | `ConfiguracaoDominio`, `RegraExpediente`, `EspecificacaoDentroDoExpediente`, `formulario.html`; constantes, regras | Média | Fronteiras antes/depois respeitadas nos testes unitários e E2E; sem números divergentes |
| 2 | Alterar quantidade máxima permitida. | `AgendamentoRequest`, `FabricaAgendamento`, `formulario.html`, `configuracao.js`; anotação, regra duplicada de fronteira | Média | Campo, DTO, domínio e testes concordam; request inválido chega como erro esperado |
| 3 | Aplicar nova taxa fixa à prévia e preço autoritativo. | `formulario.js`, `PoliticaCalculoPadraoBarbearia`, contrato/tests; dataset, centavos, fonte da verdade | Alta | UI e API mostram o mesmo cálculo; adulteração do DOM não muda resposta do servidor |
| 4 | Exigir telefone em formato válido no cadastro de cliente. | `Telefone.java`, `ClienteRequest`, testes; VO, Jakarta Validation vs regra de domínio | Média | Valores válidos/ inválidos definidos explicitamente; erro estruturado e teste de borda |
| 5 | Adicionar opção de ordenação por prioridade. | `pedidos.js`, `filtrarEOrdenarAgendamentos`/strategy de JS, `pedidos.html`, E2E | Média | Ordem determinística e empate definido; filtro existente segue passando |
| 6 | Adicionar filtro de status do pagamento no Financeiro. | `FinanceiroController/Service`, `Filtro`, view e API; DTO/HTTP/coleção | Alta | Contrato documentado, lista/total coerentes e testes do endpoint/UI |
| 7 | Alterar mensagem quando horário colide. | `EspecificacaoSemSobreposicao`, exception, `TratadorGlobalExcecoes`, E2E | Média | Código/status estável; texto aparece na UI; teste afirma mensagem sem acoplar regra à UI |
| 8 | Adicionar indicador de prioridade no `<article>` sem ler dados do servidor como HTML. | `pedidos.js`, `comandas.css`, teste E2E; DOM, `textContent`, `classList`, acessibilidade | Média | Indicador varia no nível definido, artigo mantém layout, nenhum overflow e texto acessível |
| 9 | Um botão reabre item cancelado: que endpoint/método Java seria afetado? Faça mudança apenas em clone. | `principal.js`, `AgendamentoController`, `AgendamentoService`, `Agendamento.alterarStatus`; fluxo, estado | Alta | Transição explícita, `Specification` chamada ao reativar e testes cobrem concorrência/conflito |
| 10 | Alterar código HTTP em criação de serviço. | `ServicoController.criar`, HTTP test, `docs/openapi.yaml`; `ResponseEntity`, contrato | Média | Controller, OpenAPI e teste concordam; frontend continua tratando erro corretamente |
| 11 | Remover temporariamente `@Valid` de request. Explique antes de rodar que comportamento muda e reverta. | `AgendamentoController`, request DTO, teste integration; Spring Validation | Alta | Identifica validações que não rodam no boundary e mantém invariantes de domínio necessárias |
| 12 | Adicionar uma validação na criação de adicional. | `AdicionalRequest`, `AdicionalService`, `Adicional`, testes; camada da regra | Média | Explica se é formato de entrada ou invariant; ambos os caminhos de criação impedem estado inválido |
| 13 | Trocar saída do Repository para cópia defensiva. | `AgendamentoRepositoryMemoria`, entidade/listas, teste | Alta | Caller não consegue mutar Map sem operação; locks e ordenação continuam corretos |
| 14 | Evitar reserva duplicada em teste concorrente adicionando um atraso antes do insert. | `SincronizadorOperacoesCriticas`, teste de concorrência | Alta | Só uma requisição cria; outra obtém conflito; demonstra por que o lock abrange validação e insert |
| 15 | Alterar a resposta para payload de erro inesperado sem stack trace. | `TratadorGlobalExcecoes`, DTO erro, HTTP integration test | Alta | Não vaza detalhe interno; códigos/schema seguem OpenAPI |

## Regras para praticar

1. Primeiro explique qual comportamento vai mudar e quais camadas são envolvidas.
2. Faça a alteração numa branch descartável; não aceite solução de IA sem localizar suas consequências.
3. Acrescente/ajuste um teste que falharia antes da alteração.
4. Rode teste afetado e depois a suíte adequada.
5. Descarte a branch; os exercícios não entram no código acadêmico final.
