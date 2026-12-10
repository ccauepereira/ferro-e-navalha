# Modelo de Domínio, Fronteira Front-end/Backend e Modelo ER — Ferro & Navalha

Este documento registra o modelo de domínio e a separação entre front-end e backend. O sistema atual usa **Java 21 + Spring Boot** e armazenamento em memória. O diagrama relacional ao final é apenas uma referência conceitual de persistência futura; não existe banco, SQL, transação de banco ou mapeamento ORM nesta entrega. Os registros da aplicação são perdidos quando o servidor reinicia.

---

## 1. Separação de responsabilidades: Front-end vs Backend

| Regra de negócio / comportamento | Classificação | Justificativa |
| :--- | :---: | :--- |
| Tema claro/escuro, visibilidade de página SPA, foco de teclado, abertura/fechamento de `<dialog>` | **A — Exclusivamente visual** | Estado efêmero de interface sem impacto nas invariantes de domínio. |
| Exibição de `#valor-tempo-real` e `#fim-previsto` durante digitação | **B — Validação/prévia preliminar no front-end** | Melhora a experiência de uso dando feedback imediato, sem autoridade oficial. |
| Validação de campos vazios, formatos de e-mail/data/hora e faixas (`1..5`, `0..5`) no submit | **B — Validação preliminar** + **C — Autoridade no backend** | O front-end evita requisições inválidas; o backend valida definitivamente com Bean Validation (`@Valid`) e regras de domínio. |
| Cálculo oficial de `valorCentavos` e `duracaoMinutos` do agendamento | **C — Responsabilidade definitiva do backend** | O cliente não envia valor/duração; o servidor consulta serviços/adicionais nos repositórios em memória e calcula no domínio. |
| Validação de expediente (`09:00`–`21:00`) e prevenção de conflito de horário (concorrência) | **C — Responsabilidade definitiva do backend** | O servidor verifica horário e protege a operação composta com lock local à JVM; o lock não coordena múltiplas instâncias. |
| Integridade referencial (bloqueio de exclusão de cliente/profissional vinculado e troca de categoria com reservas ativas) | **C — Responsabilidade definitiva do backend** | Regras de aplicação verificam os vínculos nos repositórios em memória. |
| Registro de pagamento (verificação `status == ATENDIDO`, unicidade 1:1, valor oficial) e estorno | **C — Responsabilidade definitiva do backend** | O cliente envia apenas `{ agendamentoId, formaPagamento }`; serviço e repositório em memória protegem unicidade e valor oficial. |
| Cálculo consolidado de `/api/financeiro/resumo` | **C — Responsabilidade definitiva do backend** | A aplicação agrega os registros presentes nos repositórios em memória. |

---

## 2. Entidades, Value Objects, Enums e Invariantes

### 2.1. Entidades de domínio

| Entidade | Identidade | Invariantes principais | Ciclo de vida |
| :--- | :--- | :--- | :--- |
| **Cliente** | `id` (UUID) | `nome` não vazio (≤ 100); `email` opcional válido. Não pode ser excluído se possuir agendamentos vinculados. | `Cadastrado → Atualizado → [Excluído se sem vínculos]` |
| **Profissional** | `id` (UUID) | `nome` não vazio; `categoria` válida (`JUNIOR`/`SENIOR`/`MASTER`); `ativo` booleano. Categoria não muda com agendamentos `AGENDADO` vinculados; não pode ser excluído se houver agendamentos. | `Ativo ⇄ Inativo` (ou `Excluído` se sem vínculos) |
| **Disponibilidade** *(evolução backend)* | `id` (UUID) | Vinculada a `Profissional` (`diaSemana`, `horaInicio`, `horaFim`, `ativo`) com `horaInicio < horaFim` dentro do expediente da barbearia (`09:00`–`21:00`). Na fase P1 é representada textualmente em `profissional.disponibilidade` (compatível na API). | `Ativa ⇄ Inativa` |
| **Serviço** | `id` (UUID / código catálogo) | `nome` único lógico; `precoCentavos >= 0`; `duracaoMinutos` ∈ `[5, 480]`; `ativo` booleano. Desativação não altera agendamentos existentes. | `Ativo ⇄ Inativo` |
| **Adicional** | `id` (UUID / código catálogo) | `nome` não vazio; `precoCentavos >= 0`; `duracaoMinutos` ∈ `[0, 180]`; `ativo` booleano. | `Ativo ⇄ Inativo` |
| **Agendamento** | `id` (UUID) | `quantidade` ∈ `[1, 5]`; `prioridade` ∈ `[0, 5]`; `clienteId` existente (quando informado); `inicio >= 09:00` e `inicio + duracaoMinutos <= 21:00`; sem sobreposição ativa para o mesmo profissional; categoria coerente com profissional; grava snapshot de nomes, preço e duração. | `AGENDADO → ATENDIDO` ou `AGENDADO → CANCELADO`; `ATENDIDO → AGENDADO` (se sem pagamento); `CANCELADO → AGENDADO` (revalidando conflito/expediente). Transição direta `CANCELADO → ATENDIDO` bloqueada (`409 INTEGRIDADE`). |
| **Pagamento** | `id` (UUID) | Relação `1:1` opcional com `Agendamento` (`agendamentoId` único); só pode ser criado se `agendamento.status == ATENDIDO`; `valorCentavos` herdado do agendamento; `formaPagamento` válida. | `Registrado → [Estornado/Removido]` |

### 2.2. Value Objects (recomendados para o domínio Java 21)

- **`DinheiroCentavos`**: encapsula `long centavos` (`>= 0`), operações de soma e multiplicação sem ponto flutuante.
- **`IntervaloHorario`**: encapsula `LocalDate data`, `LocalTime inicio`, `LocalTime fim` (`inicio < fim`), com método `sobrepoe(IntervaloHorario outro)` e `estaDentroDoExpediente(LocalTime abertura, LocalTime fechamento)`.
- **`Telefone`** *(opcional)*: encapsula normalização de dígitos e tamanho máximo (`24`).

### 2.3. Necessidade de snapshots de preço e duração nos agendamentos

**Veredito: OBRIGATÓRIO.** Se o preço de `Combo Corte + Barba` mudar de R$ 85,00 para R$ 95,00 em janeiro, atendimentos concluídos e pagos em dezembro **não podem ter seu valor ou duração alterados retroativamente**. Por isso `Agendamento` (e sua tabela de junção `agendamento_adicionais`) deve gravar os snapshots `servicoNomeSnapshot`, `valorCentavos` e `duracaoMinutos` no momento da confirmação/atualização.

### 2.4. Nota sobre serialização temporal na API REST

No domínio Java 21, os instantes podem ser modelados como `Instant`. Entretanto, para manter compatibilidade estrita com o contrato REST (`docs/openapi.yaml` e `src/js/servicos.js`):
- `ClienteResponse.criadoEm`, `AgendamentoResponse.criadoEm` e `AgendamentoResponse.atualizadoEm` são serializados como **`long` (Unix epoch em milissegundos)**, pois a ordenação por recentes utiliza diferença numérica (`b.criadoEm - a.criadoEm`).
- `PagamentoResponse.registradoEm` deve ser serializado como **string ISO-8601 UTC (`date-time`)**.

---

## 3. Diagrama de classes de domínio (Mermaid)

```mermaid
classDiagram
    class Cliente {
        +UUID id
        +String nome
        +String telefone
        +String email
        +String observacoes
        +Instant criadoEm
    }

    class Profissional {
        +UUID id
        +String nome
        +String especialidade
        +CategoriaProfissional categoria
        +String disponibilidadeResumo
        +boolean ativo
    }

    class Disponibilidade {
        +UUID id
        +DayOfWeek diaSemana
        +LocalTime horaInicio
        +LocalTime horaFim
        +boolean ativo
    }

    class Servico {
        +String id
        +String nome
        +CategoriaServico categoria
        +int precoCentavos
        +int duracaoMinutos
        +boolean ativo
    }

    class Adicional {
        +String id
        +String nome
        +int precoCentavos
        +int duracaoMinutos
        +boolean ativo
    }

    class Agendamento {
        +UUID id
        +String clienteNome
        +String telefone
        +String servicoNomeSnapshot
        +CategoriaProfissional categoriaProfissional
        +int quantidade
        +int prioridade
        +ModalidadeAtendimento modalidade
        +LocalDate data
        +LocalTime horario
        +int duracaoMinutos
        +int valorCentavos
        +StatusAgendamento status
        +String observacoes
        +Instant criadoEm
        +Instant atualizadoEm
    }

    class Pagamento {
        +UUID id
        +FormaPagamento formaPagamento
        +int valorCentavos
        +Instant registradoEm
    }

    Cliente "0..1" --> "0..*" Agendamento : solicita
    Profissional "0..1" --> "0..*" Agendamento : executa
    Profissional "1" *-- "0..*" Disponibilidade : possui janelas
    Servico "1" --> "0..*" Agendamento : referencia
    Agendamento "0..*" --> "0..*" Adicional : inclui snapshot
    Agendamento "1" --> "0..1" Pagamento : quitado por
```

---

## 4. Modelo relacional conceitual (não implementado)

Este diagrama preserva a intenção de domínio como referência de estudo. Ele não corresponde ao
armazenamento executado: o backend atual usa mapas em memória, não cria tabelas e não persiste entre
reinicializações.

```mermaid
erDiagram
    CLIENTES {
        varchar(64) id PK
        varchar(100) nome NOT_NULL
        varchar(24) telefone
        varchar(120) email
        varchar(200) observacoes
        bigint criado_em NOT_NULL
    }

    PROFISSIONAIS {
        varchar(64) id PK
        varchar(100) nome NOT_NULL
        varchar(100) especialidade
        varchar(20) categoria NOT_NULL
        varchar(100) disponibilidade
        boolean ativo NOT_NULL
    }

    DISPONIBILIDADES_PROFISSIONAL {
        varchar(64) id PK
        varchar(64) profissional_id FK
        tinyint dia_semana NOT_NULL
        time hora_inicio NOT_NULL
        time hora_fim NOT_NULL
        boolean ativo NOT_NULL
    }

    SERVICOS {
        varchar(64) id PK
        varchar(100) nome NOT_NULL
        varchar(30) categoria NOT_NULL
        int preco_centavos NOT_NULL
        int duracao_minutos NOT_NULL
        boolean ativo NOT_NULL
    }

    ADICIONAIS {
        varchar(64) id PK
        varchar(100) nome NOT_NULL
        int preco_centavos NOT_NULL
        int duracao_minutos NOT_NULL
        boolean ativo NOT_NULL
    }

    AGENDAMENTOS {
        varchar(64) id PK
        varchar(64) cliente_id FK
        varchar(100) cliente_nome NOT_NULL
        varchar(24) telefone
        varchar(64) servico_id FK
        varchar(100) servico_nome_snapshot NOT_NULL
        varchar(20) categoria_profissional NOT_NULL
        varchar(64) profissional_id FK
        int quantidade NOT_NULL
        int prioridade NOT_NULL
        varchar(20) modalidade NOT_NULL
        date data_atendimento NOT_NULL
        time horario_inicio NOT_NULL
        int duracao_minutos NOT_NULL
        int valor_centavos NOT_NULL
        varchar(20) status NOT_NULL
        varchar(500) observacoes
        bigint criado_em NOT_NULL
        bigint atualizado_em NOT_NULL
    }

    AGENDAMENTO_ADICIONAIS {
        varchar(64) agendamento_id PK,FK
        varchar(64) adicional_id PK,FK
        varchar(100) adicional_nome_snapshot NOT_NULL
        int preco_centavos_snapshot NOT_NULL
        int duracao_minutos_snapshot NOT_NULL
    }

    PAGAMENTOS {
        varchar(64) id PK
        varchar(64) agendamento_id FK,UK
        varchar(20) forma_pagamento NOT_NULL
        int valor_centavos NOT_NULL
        datetime registrado_em NOT_NULL
    }

    CLIENTES ||--o{ AGENDAMENTOS : "cliente_id"
    PROFISSIONAIS ||--o{ AGENDAMENTOS : "profissional_id"
    PROFISSIONAIS ||--o{ DISPONIBILIDADES_PROFISSIONAL : "profissional_id"
    SERVICOS ||--o{ AGENDAMENTOS : "servico_id"
    AGENDAMENTOS ||--o{ AGENDAMENTO_ADICIONAIS : "agendamento_id"
    ADICIONAIS ||--o{ AGENDAMENTO_ADICIONAIS : "adicional_id"
    AGENDAMENTOS ||--o| PAGAMENTOS : "agendamento_id (UNIQUE)"
```
