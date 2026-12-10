# 5. Padrões de projeto realmente implementados

Não foram introduzidos novos padrões no P3. Estes são os padrões presentes no backend atual.

## Repository

Define operações de coleção sem expor como os dados são armazenados. `ClienteService` depende de
`ClienteRepository`; `ClienteRepositoryMemoria` implementa a interface com `Map` e lock.

- **Problema:** acoplar regras de cliente a `Map` impediria trocar armazenamento e dificultaria testes.
- **Sem o padrão:** o serviço chamaria `map.get/put/remove` diretamente.
- **Vantagem:** contrato pequeno e adaptador substituível.
- **Custo:** interface e implementação são arquivos separados.
- **Defesa oral:** “O service fala em operações do repositório; infraestrutura decide como guardar.”

```java
public interface ClienteRepository {
    Optional<Cliente> buscarPorId(String id);
    Cliente inserir(Cliente cliente);
}

@Repository
public class ClienteRepositoryMemoria implements ClienteRepository {
    private final Map<String, Cliente> registros = new LinkedHashMap<>();
}
```

## Service Layer

`AgendamentoService` representa os casos de uso de agendamento: resolução de referências, verificação,
coordenação de domínio e persistência.

- **Problema:** concentrar fluxo em Controller ou entidade misturaria HTTP com regras/orquestração.
- **Sem o padrão:** Controller buscaria dados, chamaria regra e persistiria.
- **Vantagem:** ponto de entrada coeso para o caso de uso.
- **Custo:** exige evitar services que sejam apenas pass-through sem comportamento.
- **Defesa oral:** “O serviço coordena a operação; o Controller só traduz o protocolo.”

```java
public Cliente criar(String nome, String telefone, String email, String observacoes) {
    Cliente novo = Cliente.criar(nome, telefone, email, observacoes);
    return clienteRepository.inserir(novo);
}
```

## Specification

`EspecificacaoDisponibilidade` combina `EspecificacaoDentroDoExpediente` e
`EspecificacaoSemSobreposicao` para decidir se o horário é permitido.

- **Problema:** misturar limites do expediente e colisões numa condição extensa em cada fluxo.
- **Sem o padrão:** duplicar condições em criar, atualizar e reagendar.
- **Vantagem:** regras nomeadas e composição explícita.
- **Custo:** algumas classes pequenas a mais.
- **Defesa oral:** “A especificação transforma a regra de disponibilidade numa decisão reaproveitável.”

```java
public interface EspecificacaoDisponibilidade {
    void validar(Agendamento candidato, List<Agendamento> existentes);
}

@Bean
public List<EspecificacaoDisponibilidade> especificacoesDisponibilidade() {
    return List.of(new EspecificacaoDentroDoExpediente(), new EspecificacaoSemSobreposicao());
}
```

## Strategy

`PoliticaCalculoAgendamento` define a fórmula de duração/preço; `PoliticaCalculoPadraoBarbearia` aplica
os valores do projeto (categoria, quantidade, prioridade, modalidade e adicionais).

- **Problema:** fixar a fórmula dentro da fábrica e misturar política comercial com criação.
- **Sem o padrão:** fórmula condicional embutida na fábrica.
- **Vantagem:** uma política alternativa pode ser injetada sem mudar o fluxo de criação.
- **Custo:** hoje há uma política concreta e uma interface.
- **Defesa oral:** “A fórmula é uma regra variável isolada; a aplicação escolhe a política por DI.”

```java
@Override
public Dinheiro calcularValor(Servico servico, CategoriaProfissional categoria,
        List<Adicional> adicionais, int quantidade) {
    Dinheiro somaAdicionais = Dinheiro.ZERO;
    for (Adicional adicional : deduplicar(adicionais)) {
        somaAdicionais = somaAdicionais.somar(adicional.preco());
    }
    return servico.preco().somar(categoria.adicional()).somar(somaAdicionais).multiplicar(quantidade);
}
```

## Factory

`FabricaAgendamento` recebe dados já resolvidos, valida relações e disponibilidade, calcula preço e
duração e cria o agregado com snapshots dos adicionais.

- **Problema:** construir um agregado válido exige mais que chamar `new` e tem várias dependências.
- **Sem o padrão:** espalhar a sequência por Service/Controller.
- **Vantagem:** caminho único para criar agendamento consistente.
- **Custo:** a fábrica depende de política e regra de disponibilidade.
- **Defesa oral:** “Ela centraliza a criação válida, mantendo invariantes juntas.”

```java
List<Adicional> adicionaisUnicos = FabricaAgendamento.deduplicar(adicionais);
FabricaAgendamento.validarRegrasEntrada(dados, servico, profissional, adicionaisUnicos, dataAtual, anterior);
Dinheiro valor = politicaCalculo.calcularValor(servico, dados.categoriaProfissional(), adicionaisUnicos,
        dados.quantidade());
return new Agendamento(id, clienteIdLimpo, nomeLimpo, telefone, servico.id(), servico.nome(),
        dados.categoriaProfissional(), profissional != null ? profissional.id() : null,
        profissional != null ? profissional.nome() : null, snapshots, dados.quantidade(), dados.prioridade(),
        dados.modalidade(), dados.data(), horarioNormalizado, observacoesLimpas, duracao, valor, status,
        criadoEm, agora);
```

## Adapter

`VerificadorPagamentoAdapter` permite que agendamento consulte a condição de pagamento sem depender da
implementação interna do módulo financeiro/pagamento. `VerificadorVinculosAgendamentoAdapter` consulta
vínculos usando o repositório de agendamentos.

- **Problema:** cruzar módulos diretamente com a estrutura interna do outro módulo.
- **Sem o padrão:** service chamaria detalhes de persistência de pagamento/vínculo.
- **Vantagem:** fronteira explícita entre contratos de aplicação.
- **Custo:** uma classe adaptadora por contrato cruzado.
- **Defesa oral:** “O adaptador traduz a necessidade do módulo consumidor para o contrato existente.”

```java
@Component
public class VerificadorPagamentoAdapter implements VerificadorPagamentoAgendamento {
    private final PagamentoRepository pagamentoRepository;

    public boolean possuiPagamentoAtivo(String agendamentoId) {
        return pagamentoRepository.existePorAgendamentoId(agendamentoId);
    }
}
```

## DTO e mapeamento

Records `*Request` e `*Response` separam formato JSON de entidade. Métodos `de(...)` fazem a projeção.
Isso não é um padrão GoF, mas é uma decisão de arquitetura de transporte.

```java
public record ClienteResponse(String id, String nome, String telefone, String email,
        String observacoes, long criadoEm) {
    public static ClienteResponse de(Cliente cliente) {
        return new ClienteResponse(cliente.id(), cliente.nome(), cliente.telefone().valor(),
                cliente.email().valor(), cliente.observacoes(), cliente.criadoEm());
    }
}
```

## Injeção de dependências

Spring cria services/repositórios/adaptadores e entrega dependências nos construtores. DI não é um
padrão GoF; é o mecanismo usado para inverter dependências e substituir implementações.

```java
@Bean
public FabricaAgendamento fabricaAgendamento(PoliticaCalculoAgendamento politicaCalculo) {
    return new FabricaAgendamento(politicaCalculo);
}
```

## Tratamento global de erros

`@RestControllerAdvice` centraliza a tradução de exceções em respostas HTTP e evita repetir o mesmo
tratamento em cada endpoint. Isso é um padrão arquitetural do Spring, não um padrão GoF.

```java
@ExceptionHandler(ExcecaoDominio.class)
public ResponseEntity<ErroResponse> tratarExcecaoDominio(ExcecaoDominio ex) {
    List<ErroDetalheResponse> detalhes = ex.detalhes().stream().map(ErroDetalheResponse::de).toList();
    ErroResponse corpo = new ErroResponse(ex.codigo().name(), ex.getMessage(), detalhes);
    return ResponseEntity.status(ex.statusHttp()).body(corpo);
}
```

## Conceitos não alegados

Não há Unit of Work ou transação distribuída. O lock protege uma JVM. Não há CQRS, microsserviços,
repositório genérico nem framework de domínio externo.
