# 3. Java utilizado no projeto

Os exemplos abaixo são do código do backend e não exemplos hipotéticos.

| Recurso | Uso no projeto | Por que ajuda |
| --- | --- | --- |
| Classes | `Agendamento`, `AgendamentoService`, `AgendamentoRepositoryMemoria` | Separam estado, caso de uso e armazenamento. |
| Interfaces | `ClienteRepository`, `PoliticaCalculoAgendamento` | Definem contratos implementados por componentes diferentes. |
| Records | `ComandoAgendamento`, `AgendamentoRequest`, respostas HTTP | Agrupam dados imutáveis e geram construtor/acessores. |
| Enums | `StatusAgendamento`, `FormaPagamento` | Limitam estados e categorias aceitos. |
| Generics | `Optional<Cliente>`, `List<Agendamento>`, `ResponseEntity<T>` | Preservam tipo sem casts manuais. |
| Collections | `List`, `Map` em repositórios; mapas mantêm ordem de inserção | Guardam registros enquanto o processo está ativo. |
| Exceções | `ValidacaoException`, `ConflitoNegocioException` | Transportam falhas de domínio até o tradutor HTTP. |
| Optional | Busca por ID nos repositórios; serviço converte ausência em 404 | Obriga o chamador a lidar com possível ausência. |
| Streams | filtros em `AgendamentoService` e cálculos financeiros | Expressam operações de filtro e projeção em sequência curta. |
| Lambdas | `filter(item -> ...)`, `map(ClienteResponse::de)` | Passam comportamento local ao pipeline ou callback. |
| Imutabilidade | records, cópias de entidades nos repositórios e snapshots | Evita alteração externa do estado guardado. |
| Acesso | campos `private`, APIs públicas e construtores controlados | Restringe o estado mutável ao objeto que o possui. |
| `Objects.requireNonNull` | construtores de entidades e serviços | Falha cedo quando uma dependência obrigatória está ausente. |
| Concorrência | `ReentrantLock`, `ReadWriteLock`, `CountDownLatch`, `ExecutorService` | Coordena leituras/escritas e testa reservas simultâneas. |

## Exemplo de Stream, Optional e método de referência

Em `ClienteService`, o termo é normalizado e uma coleção é filtrada com uma lambda. Controllers usam
`stream().map(ClienteResponse::de).toList()` para projetar entidades em DTOs. O método de referência
é uma forma curta de uma lambda que chama um método estático.

## Imutabilidade e cópias

`record` torna os campos finais, mas não torna automaticamente imutáveis objetos mutáveis contidos
neles. Por isso, listas recebidas pelo domínio são copiadas/normalizadas quando necessário. Repositórios
de memória devolvem cópias das entidades para que o chamador não altere o objeto armazenado sem passar
por regras de domínio.

## Concorrência

`SincronizadorOperacoesCriticas` usa um `ReentrantLock` para serializar verificações compostas e gravação
de agendamento. As implementações de memória usam locks de leitura/escrita em torno de mapas. O teste
`ApiHttpIntegrationTest.duasRequisicoesConcorrentesNaoReservamMesmoHorario` sincroniza duas chamadas e
confirma exatamente uma criação e um conflito. Essa proteção vale para uma JVM, não para várias
instâncias nem substitui transação de banco.

## Imports Java

Os imports da aplicação são da biblioteca padrão Java: `java.time` para datas/horas, `java.util` para
coleções/Optional/Objects/UUID, `java.util.concurrent` e `java.util.concurrent.locks` para concorrência,
`java.util.function.Supplier` para executar operações dentro do lock e `java.io.Serializable` em tipos
de erro transportados. O projeto não usa reflection própria nem geração de código.
