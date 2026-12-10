# Engenharia de Software aplicada, com benefícios e custos

Não atribua um padrão pela palavra no nome: mostre a dependência e o efeito no fluxo. Os exemplos são implementações reais do backend atual. A aplicação é um monólito modular com separação em Controller, application, domain, interface repository e infrastructure conforme módulo.

## Repository

1. **Como funciona:** `AgendamentoService` depende de `AgendamentoRepository`; `AgendamentoRepositoryMemoria` implementa buscas e mutações sobre coleção protegida.
2. **Problema:** regras de agendamento não deveriam saber chaves e locks de armazenamento.
3. **Sem abstração:** Service faria `Map.get/put/remove` diretamente.
4. **Vantagem:** trocar fonte de dados sem reescrever o caso de uso; teste pode fornecer implementação controlada.
5. **Custo:** interface e implementação separam o código e exigem mapeamento de dependências.
6. **Defesa:** a interface é contrato do módulo; não afirmar que uma migração para banco é automática.

## Service Layer

`AgendamentoService` coordena resolução de referências, pagamento/vínculos, validação, fábrica e repository. O Controller traduz HTTP; a entidade protege estado.

- **Sem:** Controller buscaria dados, calcularia e gravaria.
- **Ganho:** caso de uso tem lugar testável entre borda e domínio.
- **Custo/limite:** Service pode virar pass-through ou concentrar demais. `AgendamentoService` é o fluxo mais complexo; explicar seus limites.

## Factory (Factory simples, não GoF Factory Method)

`FabricaAgendamento` normaliza e valida entrada, aplica Strategy, calcula dinheiro/duração e snapshots, e então cria `Agendamento`.

- **Sem:** repetiria a sequência de construção no Service.
- **Ganho:** caminho central de criação consistente.
- **Custo:** factory conhece política/VOs e pode crescer.
- **Justificativa:** o agregado exige invariantes e campos derivados; construtor cru não expressa esse processo. O código não implementa necessariamente o GoF *Factory Method* com subclasses; chame-a de Factory/fábrica, sem exagerar a categoria.

## Specification

`EspecificacaoDisponibilidade` define operação de validação; `EspecificacaoDentroDoExpediente` e `EspecificacaoSemSobreposicao` compõem o conjunto registrado em configuração.

- **Sem:** condicionais de hora e colisão duplicadas em criar/editar/reativar.
- **Ganho:** regras nomeadas, combináveis e testáveis.
- **Custo:** classes extras e fluxo de execução indireto.
- **Limite:** não é automaticamente uma DSL genérica; examine as implementações reais e tipos de exceção.

## Strategy

`PoliticaCalculoAgendamento` descreve fórmula; `PoliticaCalculoPadraoBarbearia` soma valor do serviço, categoria e adicionais e multiplica por quantidade; calcula duração.

- **Sem:** fórmula ficaria fixa em Factory.
- **Ganho:** política substituível sem mudar orquestração.
- **Custo:** uma interface e implementação para uma política atualmente selecionada em configuração.
- **Defesa:** a fórmula muda por regra comercial; avaliar se haveria alternativa mais simples antes de afirmar que foi essencial.

## Adapter e contratos cruzados

`VerificadorPagamentoAdapter` traduz necessidade do módulo agendamento para o contrato que consulta pagamento; `VerificadorVinculosAgendamentoAdapter` responde verificações de vínculos a outros módulos. Repository, por outro lado, separa armazenamento. Adapter traduz/integra contratos; Repository abstrai operações de persistência. A palavra “Adapter” também está no frontend (`AdaptadorApiHttp`), que adapta operações da aplicação a HTTP.

## DTO, Value Object e Service

`AgendamentoRequest`/`AgendamentoResponse` mantêm formato externo separado da entidade. `Dinheiro`, `Duracao`, `Telefone`, `Email` e `IntervaloHorario` encapsulam regras/representações de domínio. Não alegue padrão GoF DTO ou Service Layer: são padrões arquiteturais/técnicas. Value Object representa conceito por valor; entidade `Agendamento` tem identidade e ciclo de vida.

## SOLID: exemplos e limites observáveis

### Pontos concretos no código

| Abstração | Arquivo e linha | Participantes e uso |
| :--- | :--- | :--- |
| Repository | `backend/src/main/java/br/com/ferroenavalha/agendamento/repository/AgendamentoRepository.java:8`; implementação: `backend/src/main/java/br/com/ferroenavalha/agendamento/infrastructure/AgendamentoRepositoryMemoria.java:20` | `AgendamentoService` consome o contrato e configuração Spring injeta a implementação em memória. |
| Factory | `backend/src/main/java/br/com/ferroenavalha/agendamento/domain/FabricaAgendamento.java:24–71` | `AgendamentoService.montarEValidar` delega normalização e construção válida. |
| Specification | `backend/src/main/java/br/com/ferroenavalha/agendamento/domain/specification/EspecificacaoDisponibilidade.java:6`; implementações: `EspecificacaoDentroDoExpediente.java:11`, `EspecificacaoSemSobreposicao.java:11` | Service percorre as regras configuradas para validar candidato e agenda existente. |
| Strategy | `backend/src/main/java/br/com/ferroenavalha/agendamento/domain/strategy/PoliticaCalculoAgendamento.java:11`; `PoliticaCalculoPadraoBarbearia.java:15` | `FabricaAgendamento` pede valor/duração à política fornecida pelo Spring. |
| Adapter de pagamento | `backend/src/main/java/br/com/ferroenavalha/pagamento/application/VerificadorPagamentoAdapter.java:9` | Implementa o contrato que o módulo de agendamento consome, consultando o módulo de pagamento. |
| Adapter de vínculos | `backend/src/main/java/br/com/ferroenavalha/agendamento/application/VerificadorVinculosAgendamentoAdapter.java:10` | Expõe consultas de vínculos do agendamento às regras de cliente/profissional. |
| Injeção e composição | `backend/src/main/java/br/com/ferroenavalha/configuracao/ConfiguracaoDominio.java:16–43` | Configura relógio, fábrica, estratégia, specifications e calculadora financeira. |

| Princípio | Exemplo defendível | Limite/custo |
| :--- | :--- | :--- |
| SRP | Controller trata protocolo; Service coordena caso; Repository persiste; View renderiza | `ControladorAplicacao` agrega listeners de várias telas por simplicidade do frontend e é grande |
| OCP | Strategy e lista de Specifications permitem adicionar política/regra mantendo orquestração estável | Mudar regra ainda pode exigir testes/configuração; não é extensão sem alteração nenhuma |
| LSP | `AgendamentoRepositoryMemoria` implementa o contrato repository | Há só uma implementação concreta atual; teste de substituição completa continua limitado |
| ISP | Contratos de repos e verificadores são focados em domínio | Muitos arquivos/interface criam custo de navegação |
| DIP | Services recebem interfaces/adapters por construtor em vez de `new RepositoryMemoria` | Composição e Spring aumentam indireção; infraestrutura ainda é escolhida por wiring |

SOLID descreve direções de design, não prova que todo código é ideal. O Lock também possui custo: serializa seções críticas numa JVM e pode reduzir concorrência.

## Limitações conhecidas

Não há transação de banco, persistência durável, coordenação distribuída ou autenticação. O estado desaparece ao reiniciar; locks não atravessam processos. Há mais abstração que um protótipo de uma classe precisaria, mas as fronteiras estão exercitadas pelos services, teste de API/concorrência e regras por módulo.

Guia prévio detalhado: [`docs/apresentacao/05-design-patterns.md`](../apresentacao/05-design-patterns.md). Diagramas de dependência: [`docs/apresentacao/02-arquitetura-modular.md`](../apresentacao/02-arquitetura-modular.md).
