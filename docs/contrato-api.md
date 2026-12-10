# Contrato Definitivo da API REST — Ferro & Navalha

Especificação definitiva (v1.0) da comunicação entre `src/js/api.js` (`AdaptadorApiHttp`) e o backend atual em **Java 21 + Spring Boot**, com repositórios em memória. O esquema formal OpenAPI 3.1 está em [docs/openapi.yaml](openapi.yaml).

> **Governança:** este contrato é de autoridade arquitetural do **Cauê**. O front-end não deve alterar rotas, DTOs, enums ou códigos HTTP sem aprovação prévia.

---

## 1. Regras transversais do contrato

- **Base URL:** configurável em `CONFIGURACAO.apiBaseUrl` (padrão `/api`, ou `http://localhost:8080/api` em desenvolvimento).
- **Content-Type:** `application/json; charset=UTF-8`.
- **Autoridade do backend (anti-manipulação):**
  - Em `POST`/`PUT /api/agendamentos`, o front-end envia apenas `AgendamentoRequest` (**nunca** `id`, `valorCentavos`, `duracaoMinutos`, `status`, `criadoEm`, `atualizadoEm`). O backend calcula e persiste os snapshots oficiais.
  - Em `POST /api/pagamentos`, o front-end envia apenas `{ agendamentoId, formaPagamento }`. O backend obtém `valorCentavos` do agendamento concluído (`ATENDIDO`) no repositório em memória.
  - Em `POST /api/clientes`, `/api/servicos`, `/api/adicionais` e `/api/profissionais`, o backend gera e retorna o `id` definitivo; o front-end consome o objeto retornado pela resposta `201 Created`.
- **Valores monetários:** sempre inteiros em **centavos** (`Integer`/`Long` em Java e números inteiros no JSON).
- **Formatos temporais no JSON (atenção para serialização Jackson no Spring Boot):**
  - `ClienteResponse.criadoEm`, `AgendamentoResponse.criadoEm` e `AgendamentoResponse.atualizadoEm`: **inteiro `int64` (Unix epoch em milissegundos)** — consumido numericamente por `ESTRATEGIAS_ORDENACAO.recente` (`b.criadoEm - a.criadoEm`).
  - `PagamentoResponse.registradoEm`: **string ISO-8601 UTC (`date-time`)**.
  - `data`: `YYYY-MM-DD`; `horario`: `HH:mm` (`^([01]\d|2[0-3]):[0-5]\d$`).
- **Ausência de fallback silencioso:** quando `CONFIGURACAO.modoApi === 'http'`, qualquer falha de rede (`503 REDE`), timeout (`504 TIMEOUT`) ou erro HTTP (`4xx`/`5xx`) lança `ErroAplicacao` e **jamais** grava ou lê de `localStorage`.
- **Respostas não-JSON em falhas de proxy/servidor:** em respostas `4xx`/`5xx` com corpo HTML/texto (ex.: `502 Bad Gateway`), `AdaptadorApiHttp` preserva o status HTTP real como `ErroAplicacao('ERRO_HTTP', ..., [], status)`. Em respostas `2xx` com corpo não-JSON, lança `ErroAplicacao('RESPOSTA_INVALIDA', ..., [], status)`.

---

## 2. Enums oficiais e Envelope de Erro

### 2.1. Enums

| Enum | Valores aceitos | Observação |
| :--- | :--- | :--- |
| `CategoriaProfissional` | `JUNIOR`, `SENIOR`, `MASTER` | Adicionais de preço: `0`, `1000`, `2500` centavos |
| `ModalidadeAtendimento` | `BARBEARIA`, `DOMICILIO` | Local do atendimento |
| `StatusAgendamento` | `AGENDADO`, `ATENDIDO`, `CANCELADO` | Ciclo de vida do agendamento |
| `FormaPagamento` | `PIX`, `DINHEIRO`, `CARTAO_CREDITO`, `CARTAO_DEBITO` | Meio registrado no controle interno |
| `CategoriaServico` | `Corte`, `Barba`, `Combo`, `Química`, `Pacote`, `Outro` | Classificação de catálogo |

### 2.2. Envelope padrão de erro (`ErroResponse`)

```json
{
  "codigo": "VALIDACAO | NAO_ENCONTRADO | CONFLITO_HORARIO | FORA_EXPEDIENTE | INTEGRIDADE | CONFLITO | ERRO_INTERNO",
  "mensagem": "Descrição legível do erro",
  "detalhes": [
    { "campo": "horario", "mensagem": "Mensagem específica do campo (ou null)" }
  ]
}
```

| Código HTTP | `codigo` esperado | Quando retornar |
| :---: | :--- | :--- |
| `400` | `VALIDACAO` | Campo obrigatório ausente, formato inválido (`data`, `horario`, `email`), enum inválido ou limite excedido |
| `404` | `NAO_ENCONTRADO` | Recurso não encontrado por `{id}` ou referência inexistente (`clienteId`, `servicoId`, `profissionalId`, `adicionaisIds`) |
| `409` | `CONFLITO_HORARIO`, `FORA_EXPEDIENTE`, `INTEGRIDADE`, `CONFLITO` | Sobreposição de horário, término > `21:00`, edição/exclusão de agendamento pago, transição `CANCELADO -> ATENDIDO`, pagamento duplicado, exclusão com vínculos |
| `500` | `ERRO_INTERNO` | Falha inesperada no servidor |

---

## 3. Especificação completa por recurso (14 rotas · 24 operações)

### 3.1. Agendamentos (6 operações)

| Método | Rota | Parâmetros | Request DTO | Response / Status | Regras de negócio |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/agendamentos` | Query: `data`, `status`, `modalidade`, `profissionalId`, `busca` | — | `200 OK` (`AgendamentoResponse[]`) | Filtragem opcional; `busca` pesquisa em `clienteNome`, `telefone`, `servicoNome` e `profissionalNome` |
| `GET` | `/api/agendamentos/{id}` | Path: `id` | — | `200 OK` (`AgendamentoResponse`) / `404` | Busca individual |
| `POST` | `/api/agendamentos` | — | `AgendamentoRequest` | `201 Created` (`AgendamentoResponse`) / `400`, `404`, `409` | Valida campos, `clienteId` (se informado), serviço/profissional/adicionais ativos, categoria coerente, expediente `09:00`–`21:00`, conflito de horário; grava snapshot de nomes, preço e duração |
| `PUT` | `/api/agendamentos/{id}` | Path: `id` | `AgendamentoRequest` | `200 OK` (`AgendamentoResponse`) / `400`, `404`, `409` | Bloqueado (`409 INTEGRIDADE`) se houver pagamento ativo; revalida expediente/conflito e recalcula snapshots |
| `DELETE` | `/api/agendamentos/{id}` | Path: `id` | — | `204 No Content` / `404`, `409` | Bloqueado (`409 INTEGRIDADE`) se houver pagamento ativo |
| `PATCH` | `/api/agendamentos/{id}/status` | Path: `id` | `{ "status": StatusAgendamento }` | `200 OK` (`AgendamentoResponse`) / `400`, `404`, `409` | Saída de `ATENDIDO` bloqueada se pago (`409`); `CANCELADO -> ATENDIDO` bloqueado (`409`); retorno para `AGENDADO` revalida conflito e expediente |

**Campos de `AgendamentoRequest`:**
- **Obrigatórios:** `clienteNome` (string 1..100), `servicoId` (string), `categoriaProfissional` (`CategoriaProfissional`), `quantidade` (int 1..5), `prioridade` (int 0..5), `modalidade` (`ModalidadeAtendimento`), `data` (`YYYY-MM-DD`), `horario` (`HH:mm`).
- **Opcionais:** `clienteId` (string | null), `telefone` (string ≤ 24), `profissionalId` (string | null), `adicionaisIds` (string[], itens únicos), `observacoes` (string ≤ 500).

**Exemplo válido (`POST /api/agendamentos`):**
```json
{
  "clienteId": "cli-001",
  "clienteNome": "Lucas Andrade",
  "telefone": "(85) 99888-9999",
  "servicoId": "COMBO",
  "categoriaProfissional": "SENIOR",
  "profissionalId": "pro-001",
  "adicionaisIds": ["SOBRANCELHA"],
  "quantidade": 1,
  "prioridade": 4,
  "modalidade": "BARBEARIA",
  "data": "2026-12-10",
  "horario": "10:00",
  "observacoes": "Acabamento com navalha"
}
```
**Resposta (`201 Created`):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "clienteId": "cli-001",
  "clienteNome": "Lucas Andrade",
  "telefone": "(85) 99888-9999",
  "servicoId": "COMBO",
  "servicoNome": "Combo Corte + Barba",
  "categoriaProfissional": "SENIOR",
  "profissionalId": "pro-001",
  "profissionalNome": "Rafael Lima",
  "adicionaisIds": ["SOBRANCELHA"],
  "adicionaisNomes": ["Sobrancelha na Navalha"],
  "quantidade": 1,
  "prioridade": 4,
  "modalidade": "BARBEARIA",
  "data": "2026-12-10",
  "horario": "10:00",
  "observacoes": "Acabamento com navalha",
  "duracaoMinutos": 70,
  "valorCentavos": 11000,
  "status": "AGENDADO",
  "criadoEm": 1796842800000,
  "atualizadoEm": 1796842800000
}
```
**Exemplo inválido (`POST /api/agendamentos` às `20:30` com Combo 60 min → `409 Conflict`):**
```json
{
  "codigo": "FORA_EXPEDIENTE",
  "mensagem": "O atendimento deve ocorrer integralmente entre 09:00 e 21:00.",
  "detalhes": [{ "campo": "horario", "mensagem": "Horário fora do expediente da barbearia." }]
}
```

---

### 3.2. Clientes (4 operações)

| Método | Rota | Parâmetros | Request DTO | Response / Status | Regras de negócio |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/clientes` | Query: `busca` | — | `200 OK` (`ClienteResponse[]`) | Filtra por `nome`, `telefone` ou `email` |
| `POST` | `/api/clientes` | — | `ClienteRequest` | `201 Created` (`ClienteResponse`) / `400` | `nome` obrigatório (1..100); `telefone` ≤ 24; `email` opcional válido ≤ 120; `observacoes` ≤ 200 |
| `PUT` | `/api/clientes/{id}` | Path: `id` | `ClienteRequest` | `200 OK` (`ClienteResponse`) / `400`, `404` | Atualiza cadastro existente |
| `DELETE` | `/api/clientes/{id}` | Path: `id` | — | `204 No Content` / `404`, `409` | Bloqueado (`409 INTEGRIDADE`) se houver agendamentos vinculados |

**Exemplo válido (`POST /api/clientes`):** `{ "nome": "Lucas Andrade", "telefone": "(85) 99888-9999", "email": "lucas@exemplo.com", "observacoes": "Prefere tesoura" }` → `201` com `id` e `criadoEm` (`int64`).
**Exemplo inválido (`POST /api/clientes`):** `{ "nome": "Lucas", "email": "invalido" }` → `400 VALIDACAO` (`campo: "cliente-email"`).

---

### 3.3. Serviços e Adicionais (6 operações)

| Método | Rota | Parâmetros | Request DTO | Response / Status | Regras de negócio |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/servicos` | Query: `ativo` (boolean), `busca` | — | `200 OK` (`ServicoResponse[]`) | Lista serviços |
| `POST` | `/api/servicos` | — | `ServicoCreateRequest` | `201 Created` (`ServicoResponse`) / `400` | `nome` (1..100), `categoria` (`CategoriaServico`), `precoCentavos >= 0`, `duracaoMinutos` ∈ `[5, 480]`, nasce `ativo: true` |
| `PUT` | `/api/servicos/{id}` | Path: `id` | `ServicoUpdateRequest` | `200 OK` (`ServicoResponse`) / `400`, `404` | Mesmos campos + `ativo` (boolean obrigatório); não altera snapshots históricos |
| `GET` | `/api/adicionais` | Query: `ativo` (boolean) | — | `200 OK` (`AdicionalResponse[]`) | Lista adicionais |
| `POST` | `/api/adicionais` | — | `AdicionalCreateRequest` | `201 Created` (`AdicionalResponse`) / `400` | `nome` (1..100), `precoCentavos >= 0`, `duracaoMinutos` ∈ `[0, 180]`, nasce `ativo: true` |
| `PUT` | `/api/adicionais/{id}` | Path: `id` | `AdicionalUpdateRequest` | `200 OK` (`AdicionalResponse`) / `400`, `404` | Mesmos campos + `ativo` (boolean obrigatório) |

**Exemplo válido (`POST /api/servicos`):** `{ "nome": "Corte Infantil", "categoria": "Corte", "precoCentavos": 3500, "duracaoMinutos": 25 }` → `201`.
**Exemplo inválido (`POST /api/adicionais`):** `{ "nome": "Extra", "precoCentavos": -100, "duracaoMinutos": 10 }` → `400 VALIDACAO`.

---

### 3.4. Profissionais / Equipe (4 operações)

| Método | Rota | Parâmetros | Request DTO | Response / Status | Regras de negócio |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/profissionais` | Query: `ativo` (boolean) | — | `200 OK` (`ProfissionalResponse[]`) | Lista profissionais |
| `POST` | `/api/profissionais` | — | `ProfissionalCreateRequest` | `201 Created` (`ProfissionalResponse`) / `400` | `nome` (1..100) e `categoria` obrigatórios; `especialidade` ≤ 100 e `disponibilidade` ≤ 100 opcionais; nasce `ativo: true` |
| `PUT` | `/api/profissionais/{id}` | Path: `id` | `ProfissionalUpdateRequest` | `200 OK` (`ProfissionalResponse`) / `400`, `404`, `409` | Mesmos campos + `ativo` (boolean obrigatório); mudança de `categoria` bloqueada (`409 INTEGRIDADE`) com agendamentos `AGENDADO` vinculados |
| `DELETE` | `/api/profissionais/{id}` | Path: `id` | — | `204 No Content` / `404`, `409` | Bloqueado (`409 INTEGRIDADE`) com agendamentos vinculados |

**Exemplo válido (`POST /api/profissionais`):** `{ "nome": "Rafael Lima", "especialidade": "Degradê", "categoria": "SENIOR", "disponibilidade": "Seg a Sáb · 09h às 21h" }` → `201`.
**Exemplo inválido (`POST /api/profissionais`):** `{ "nome": "Rafael", "categoria": "PLENO" }` → `400 VALIDACAO`.

---

### 3.5. Pagamentos e Financeiro (4 operações)

| Método | Rota | Parâmetros | Request DTO | Response / Status | Regras de negócio |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/pagamentos` | Query: `formaPagamento` | — | `200 OK` (`PagamentoResponse[]`) | Lista registros de pagamento |
| `POST` | `/api/pagamentos` | — | `PagamentoRequest` (`{ agendamentoId, formaPagamento }`) | `201 Created` (`PagamentoResponse`) / `400`, `404`, `409` | Somente para agendamento `ATENDIDO` (`409 INTEGRIDADE` caso contrário) sem pagamento ativo (`409 CONFLITO`); `valorCentavos` calculado no servidor |
| `DELETE` | `/api/pagamentos/{id}` | Path: `id` | — | `204 No Content` / `404` | Remove (estorna) registro de pagamento |
| `GET` | `/api/financeiro/resumo` | Query: `dataInicio`, `dataFim` (`YYYY-MM-DD`) | — | `200 OK` (`ResumoFinanceiroResponse`) / `400` | Totais em centavos inteiros: `previstoCentavos`, `recebidoCentavos`, `pendenteCentavos`, `ticketMedioCentavos`, `quantidadePagamentos` |

**Exemplo válido (`POST /api/pagamentos`):** `{ "agendamentoId": "agd-001", "formaPagamento": "PIX" }` → `201` com `valorCentavos` oficial e `registradoEm` ISO-8601.
**Exemplo inválido (`POST /api/pagamentos`):** `{ "agendamentoId": "agd-001", "formaPagamento": "BOLETO" }` → `400 VALIDACAO`.

---

## 4. Compatibilidade verificada entre `AdaptadorApiLocal` e `AdaptadorApiHttp`

Ambos implementam exatamente os mesmos **24 métodos assíncronos** (mapeados 1:1 para as **24 operações HTTP** em **14 rotas**), aceitam os mesmos objetos de filtro opcional (incluindo tratamento uniforme de `ativo` vazio/nulo/booleano), lançam `ErroAplicacao('NAO_ENCONTRADO', ..., [], 404)` em `GET /{id}`, `PUT /{id}`, `PATCH /{id}/status` e `DELETE /{id}` para IDs inexistentes, e retornam os mesmos formatos de resposta.

A validação real de `AdaptadorApiHttp` contra um servidor HTTP local (cobrindo todas as 24 operações, paridade com `AdaptadorApiLocal`, erros `400`, `404`, `409`, `502` HTML não-JSON, `200` malformado `RESPOSTA_INVALIDA`, `504` timeout, `503` rede offline e zero fallback silencioso para `localStorage`) é executada automaticamente em [testes/contrato-api-http.mjs](../testes/contrato-api-http.mjs).
