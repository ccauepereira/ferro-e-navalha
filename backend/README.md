# Backend Ferro & Navalha

Backend do Ferro & Navalha, construído com Java 21 e Spring Boot. A camada HTTP implementa o contrato em `../docs/openapi.yaml` e delega regras de negócio aos serviços de aplicação e ao domínio. Os repositórios em memória são a persistência definitiva desta entrega acadêmica; os dados são perdidos quando o processo reinicia.

## Executar e verificar

Na raiz do repositório, gere primeiro os arquivos de interface; depois, na pasta `backend/`:

```bash
node scripts/build.mjs
cd backend
./mvnw spring-boot:run
./mvnw clean verify
```

O servidor integrado fica em `http://localhost:8080/`; a API expõe recursos sob `/api`. Maven inclui o `dist/` gerado como conteúdo estático do JAR. A verificação inclui testes de domínio, integração HTTP com servidor embarcado, concorrência, arquitetura, Checkstyle, PMD, SpotBugs e JaCoCo.

## Operações REST

| Recurso | Operações |
| --- | --- |
| `/api/agendamentos` | `GET` com filtros e `POST`; `GET` e `PUT` por ID; `PATCH /{id}/status`; `DELETE` por ID |
| `/api/clientes` | `GET` com busca e `POST`; `PUT` e `DELETE` por ID |
| `/api/servicos` | `GET` com filtros, `POST` e `PUT` por ID |
| `/api/adicionais` | `GET` com filtro, `POST` e `PUT` por ID |
| `/api/profissionais` | `GET` com filtro, `POST`; `PUT` e `DELETE` por ID |
| `/api/pagamentos` | `GET` com filtro, `POST`; `DELETE` por ID para estorno |
| `/api/financeiro/resumo` | `GET` com `dataInicio` e `dataFim` opcionais |

Os DTOs validam a entrada, rejeitam campos desconhecidos e mantêm valores monetários em centavos. Os controllers traduzem HTTP e não implementam regras de negócio. Erros de domínio e validação seguem o formato `ErroResponse` do OpenAPI.

## Design Patterns e padrões arquiteturais implementados

- **Repository** — interfaces em `*/repository/` isolam serviços do armazenamento. Implementações `*RepositoryMemoria` em `*/infrastructure/` copiam entidades e protegem coleções com `ReadWriteLock`.
- **Service Layer** — classes `*Service` em `*/application/` coordenam casos de uso, repositórios e sincronização das operações que precisam ser atômicas.
- **Specification** — `EspecificacaoDisponibilidade` compõe as verificações de expediente e sobreposição de horários.
- **Strategy** — `PoliticaCalculoAgendamento` permite substituir o cálculo de preço e duração; `PoliticaCalculoPadraoBarbearia` contém a política atual.
- **Factory** — `FabricaAgendamento` valida referências, aplica regras do domínio e cria agendamentos com cálculos e snapshots históricos.
- **Adapter** — `VerificadorPagamentoAdapter` integra pagamento ao caso de uso de agendamento; `VerificadorVinculosAgendamentoAdapter` conecta vínculos de agendamento aos serviços de cliente e profissional.
- **DTO e mapeamento de transporte** — records `*Request` e `*Response` separam o contrato HTTP das entidades; métodos `de(...)` convertem entidades para respostas.
- **Controller Advice** — `TratadorGlobalExcecoes` traduz exceções de domínio, validação, parsing e recurso inexistente em respostas HTTP consistentes.
- **Injeção de dependências** — Spring compõe serviços, adaptadores, políticas e relógio via construtores/configuração. É o mecanismo de composição usado pelo projeto, não um padrão GoF adicional.

### Exemplos de classes centrais

`AgendamentoController` mantém a fronteira HTTP fina e encaminha o request ao caso de uso:

```java
@PostMapping
public ResponseEntity<AgendamentoResponse> criar(@Valid @RequestBody AgendamentoRequest requisicao) {
    AgendamentoResponse resposta = AgendamentoResponse.de(agendamentoService.criar(requisicao.paraComando()));
    return ResponseEntity.status(HttpStatus.CREATED).body(resposta);
}
```

`FabricaAgendamento` aplica validações e usa a política de cálculo injetada. `EspecificacaoDentroDoExpediente` e `EspecificacaoSemSobreposicao` verificam disponibilidade antes de gravar ou reativar agendamentos.

## Organização dos módulos

Cada módulo de negócio usa, conforme necessário, os pacotes `domain`, `application`, `repository`, `infrastructure` e `controller`. `compartilhado` reúne valores comuns, exceções, sincronização e tratamento global de erros; `configuracao` compõe as implementações e políticas da aplicação.

O inventário de classes e o material de apresentação, incluindo fluxos, dependências e perguntas de defesa, estão em [`../docs/apresentacao/`](../docs/apresentacao/).

A árvore completa está em [`ARVORE.md`](ARVORE.md). As regras permanentes de formatação Java estão em [`AGENTS.md`](AGENTS.md), e o Checkstyle verifica fontes principais e testes durante `verify`.
