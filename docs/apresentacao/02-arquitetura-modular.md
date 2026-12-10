# 2. Arquitetura modular

## Caminho de uma requisição

Cada módulo de negócio organiza as classes em `controller`, `application`, `domain`, `repository` e
`infrastructure` conforme a necessidade. `controller` é a borda HTTP; `application` coordena casos de
uso; `domain` expressa invariantes; `repository` define operações de persistência; e
`infrastructure` implementa essas operações em memória.

```mermaid
sequenceDiagram
    participant UI as Interface JavaScript
    participant A as AdaptadorApiHttp
    participant C as AgendamentoController
    participant S as AgendamentoService
    participant F as FabricaAgendamento / domínio
    participant R as AgendamentoRepository
    UI->>A: POST /api/agendamentos (JSON)
    A->>C: HTTP + DTO validado
    C->>S: criar(ComandoAgendamento)
    S->>F: criar dados após resolver referências
    F-->>S: Agendamento validado e calculado
    S->>R: inserir dentro da seção crítica
    R-->>S: cópia persistida
    S-->>C: Agendamento
    C-->>A: 201 + AgendamentoResponse
    A-->>UI: JSON autoritativo
```

## Dependências e fronteiras

Serviços dependem das interfaces `*Repository`, não das classes concretas de memória. Isso permite
testar a aplicação e trocar a persistência sem fazer Controller ou domínio conhecerem coleções. O
desacoplamento é real mesmo havendo uma implementação atual: as interfaces definem o contrato interno
do módulo, enquanto infraestrutura fica no pacote externo.

Controllers recebem DTOs `Request`, validam a forma de entrada e retornam DTOs `Response`. A conversão
fica próxima da borda HTTP. A configuração `ConfiguracaoDominio` declara políticas/relógio e o Spring
injeta dependências por construtor.

## Decisões de complexidade

As interfaces de repositório foram mantidas porque separam armazenamento dos casos de uso e são usadas
na injeção de dependências. `Specification` é mantida para compor as verificações de expediente e
conflito em criação e atualização. `Strategy` é pequena, mas separa a fórmula comercial que pode mudar.
`FabricaAgendamento` agrega referências resolvidas, validação, cálculo e snapshots num único ponto de
criação. Os adaptadores de vínculos/pagamento deixam módulos interagirem sem compartilhar detalhes de
implementação.

Não há justificativa para unificar DTOs de entrada e saída: seus campos e responsabilidades diferem.
Também não foram introduzidos repositórios genéricos, camada de mapeamento universal, interfaces para
cada classe, ou abstrações de banco que não seriam exercitadas.

## SOLID e Clean Code observáveis

- Responsabilidade única aparece na divisão Controller/Service/domínio/repositório.
- Inversão de dependência aparece quando serviços recebem interfaces de repositório.
- Aberto/fechado aparece na política de cálculo substituível, sem alterar `FabricaAgendamento`.
- Encapsulamento aparece nas entidades que validam na criação e controlam transições.
- Nomes e métodos em português identificam o vocabulário do domínio.

Esses princípios orientam escolhas concretas; não são uma meta de aumentar o número de classes.
