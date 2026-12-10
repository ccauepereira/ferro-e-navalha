# Java do repositório

Guia de revisão para quem já conhece Java/POO. O objetivo é saber explicar como recursos comuns da linguagem apoiam as regras, não decorar cada método gerado.

## Percurso curto: Command → Service → Domain → Repository

Abra `backend/src/main/java/br/com/ferroenavalha/agendamento/application/ComandoAgendamento.java`: record de aplicação agrupa campos de entrada normalizados. `AgendamentoService.criar` resolve dados e coordena a operação. `FabricaAgendamento.criar` produz um agregado válido. `Agendamento` guarda estado e valida transições. `AgendamentoRepository` é interface; `AgendamentoRepositoryMemoria` implementa busca/gravação.

Esses são tipos distintos: record não é entidade por ter campos; entidade não deve carregar request HTTP; interface repository não armazena; implementação em memória não é regra de negócio.

## Collections

- `List<T>`: sequência, pode repetir elementos, preserva ordem de coleção. Usada para resultados, extras e regras compostas.
- `Map<K,V>`: associa uma chave a um valor. Os repositórios indexam por ID; inserir a mesma chave substitui a entrada se o método aceitar, mas as implementações verificam existência conforme operação.
- `Set<T>`: representa valores sem repetição. `FabricaAgendamento.deduplicar` usa estrutura ordenada para eliminar IDs de adicionais repetidos.
- `LinkedHashMap`/`LinkedHashSet`: mantêm ordem de inserção, além das semânticas de Map/Set. Não prometem ordenação alfabética.

Antes de escolher, responda: preciso buscar por ID, percorrer em ordem, permitir repetição ou deduplicar? Não diga “Map é sempre mais rápido” sem analisar chave, volume e contrato.

## Generics, Optional, Stream e Lambda

`Optional<Cliente>` é o resultado de uma busca possivelmente vazia, não um substituto geral para qualquer campo nulo. Service converte ausência em exceção de recurso não encontrado. `List<Agendamento>` e `ResponseEntity<AgendamentoResponse>` retêm tipos sem cast.

Streams transformam dados, mas não são uma coleção nova automaticamente. Em controller, `stream().map(AgendamentoResponse::de).toList()` projeta uma lista de entidades para uma lista de DTOs. `filter(x -> condição)` recebe uma lambda; `map(AgendamentoResponse::de)` é referência a método equivalente a uma lambda que chama esse método. Não use Stream só por ser moderno: laços podem ser mais claros em lógica com mutação/controle.

## Records, enums e imutabilidade

Records como requests/responses oferecem estado final e métodos de acesso derivados. Eles não tornam objetos mutáveis contidos (por exemplo, uma lista) profundamente imutáveis; coleções podem precisar de cópia defensiva. Enums (`StatusAgendamento`, `ModalidadeAtendimento`, `FormaPagamento`) tornam explícitos valores permitidos; não são strings livres.

`SnapshotAdicional` guarda os dados comerciais do adicional aplicados naquele agendamento. O catálogo pode mudar depois; o snapshot preserva a descrição/preço usados no registro. `Dinheiro` usa unidades inteiras de centavos e operações controladas; não substitua por `double` em cálculo financeiro.

## Exceções e biblioteca padrão

- `ValidacaoException`: entrada viola requisito/domínio com detalhes.
- `RecursoNaoEncontradoException`: ausência traduzida em 404.
- `ConflitoNegocioException`: regra de conflito/integridade traduzida em 409.
- `java.time`: `LocalDate`, `LocalTime`, `Duration`/tipos próprios para datas, horários e duração.
- `UUID`: identificador de agendamento em criação; não confunda com banco sequencial.
- `Objects.requireNonNull`: falha antecipadamente quando uma dependência/entrada obrigatória está ausente.
- `ReentrantLock`, `ReadWriteLock`, `Supplier`, `Runnable`: sincronização e passar operação para seção crítica.

## Concorrência: raciocínio que precisa ser dito

Uma checagem de disponibilidade seguida de insert sem exclusão pode intercalar: duas chamadas leem “livre”, ambas aceitam e gravam. `SincronizadorOperacoesCriticas.executar` envolve validação e mutação com um lock; os repositories também guardam coleções. A garantia é para threads dentro do mesmo processo JVM. Sem banco/transação/lock distribuído, duas instâncias independentes ainda podem aceitar conflito.

## Perguntas de autochecagem

1. Por que `Optional.empty()` não é a resposta HTTP 404 por si só?
2. Se uma lista dentro de um record for alterável, o record fica imutável?
3. Quando `LinkedHashSet` é preferível a `List` para adicionais?
4. O que muda entre `filter` e `map`?
5. Qual é o trecho que precisa ficar atômico para não haver dupla reserva?

Para guias detalhados preexistentes de Java, Streams, cópias e concorrência, veja [`docs/apresentacao/03-java.md`](../apresentacao/03-java.md). Inventário por classe: [`inventario-classes.md`](../apresentacao/inventario-classes.md).
