# Roteiro de domínio técnico

Material para o responsável explicar a versão final do repositório sem depender de IA. O roteiro combina a interface em JavaScript, a API Spring Boot autorizada pelo professor no P4.4 e o domínio Java. Java 21 e armazenamento em memória continuam; não há MySQL nem deploy.

## Antes da apresentação

1. Execute os testes locais listados em [`09-ferramentas.md`](09-ferramentas.md).
2. Abra a aplicação, cadastre um cliente e um serviço, crie um agendamento, conclua-o, registre um pagamento e mostre o resumo.
3. Repita uma tentativa com horário conflitante e explique o erro HTTP e sua mensagem na interface.
4. Treine as perguntas de [`10-perguntas-tecnicas.md`](10-perguntas-tecnicas.md) sem ler [`12-gabarito.md`](12-gabarito.md).
5. Faça duas alterações reversíveis em um clone de estudo usando [`11-exercicios-praticos.md`](11-exercicios-praticos.md), sem tocar na branch de entrega.

## Apresentação individual de até 30 minutos

| Tempo | Demonstração | Arquivo para abrir |
| :---: | :--- | :--- |
| 0–3 min | Tema, sete telas, limites da persistência e escopo | `README.md`; `docs/apresentacao/01-visao-geral.md` |
| 3–7 min | Formulário, dez campos, validação DOM, prévia `dataset.preco` e cartão `article` | `src/html/componentes/formulario.html`; `src/js/formulario.js`; `src/js/pedidos.js` |
| 7–13 min | Caminho de um agendamento do evento até o Repository e de volta | `src/js/principal.js`; `src/js/api.js`; `AgendamentoController`; `AgendamentoService` |
| 13–18 min | Preço, duração, expediente e sobreposição | `FabricaAgendamento`; `PoliticaCalculoPadraoBarbearia`; `Especificacao*` |
| 18–22 min | Conclusão, pagamento e resumo financeiro | `AgendamentoService`; `PagamentoService`; `FinanceiroService` |
| 22–26 min | Repository, Factory, Specification, Strategy e Adapter com custos | `docs/estudo/07-engenharia-de-software.md` |
| 26–29 min | Testes HTTP, concorrência, arquitetura, cobertura e limites | `docs/estudo/09-ferramentas.md` |
| 29–30 min | Dizer o que sabe e localizar o próximo arquivo a consultar | Mapa em [`02-mapa-do-codigo.md`](02-mapa-do-codigo.md) |

## Ordem pedagógica

A sequência depende dos pré-requisitos reais: DOM/eventos e JavaScript assíncrono; Java e coleções; Stream/Lambda/Optional; domínio e invariantes; camadas; Spring; testes e ferramentas. A trilha horária está em [`03-trilha-de-estudo.md`](03-trilha-de-estudo.md).

## Navegação do material

- Conceitos e prioridades: [`01-matriz-conhecimentos.md`](01-matriz-conhecimentos.md)
- Arquivos, responsabilidades e dificuldade: [`02-mapa-do-codigo.md`](02-mapa-do-codigo.md) e inventário das 101 classes em [`../apresentacao/inventario-classes.md`](../apresentacao/inventario-classes.md)
- Fluxos: [`04-fluxos-da-aplicacao.md`](04-fluxos-da-aplicacao.md)
- Java, Spring, engenharia, Web e ferramentas: documentos `05`–`09`
- Perguntas sem respostas: [`10-perguntas-tecnicas.md`](10-perguntas-tecnicas.md); respostas separadas em [`12-gabarito.md`](12-gabarito.md)
- Exercícios sem soluções: [`11-exercicios-praticos.md`](11-exercicios-praticos.md)
- Glossário: [`13-glossario.md`](13-glossario.md)

## Regras de estudo

Use **30% de teoria e 70% de prática**: leia um conceito por até 10 minutos, localize-o no arquivo, execute ou teste o fluxo e explique-o com palavras próprias. Não memorize nomes de padrões; explique a decisão, o custo e uma alternativa simples.
