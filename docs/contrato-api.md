# Contrato Definitivo da API REST — Ferro & Navalha

Especificação definitiva (v1.0) da comunicação entre `src/js/api.js` (`AdaptadorApiHttp`) e o futuro backend em **Java 21 + Spring Boot + MySQL**. O esquema formal legível por máquina está em [docs/openapi.yaml](openapi.yaml).

> **Governança:** este contrato é de autoridade arquitetural do **Cauê**. O front-end não deve alterar rotas, DTOs, enums ou códigos HTTP sem aprovação prévia.

---

## 1. Regras transversais do contrato

- **Base URL:** configurável em `CONFIGURACAO.apiBaseUrl` (padrão `/api`, ou `http://localhost:8080/api` em desenvolvimento).
- **Content-Type:** `application/json; charset=UTF-8`.
- **Autoridade do backend (anti-manipulação):**
  - Em `POST`/`PUT /api/agendamentos`, o front-end envia apenas `AgendamentoRequest` (**nunca** `id`, `valorCentavos`, `duracaoMinutos`, `status`, `criadoEm`, `atualizadoEm`). O backend calcula e persiste os snapshots oficiais.
  - Em `POST /api/pagamentos`, o front-end envia apenas `{ agendamentoId, formaPagamento }`. O backend lê `valorCentavos` diretamente do agendamento concluído no MySQL.
  - Em `POST /api/clientes`, `/api/servicos`, `/api/adicionais` e `/api/profissionais`, o backend gera e retorna o `id` definitivo; o front-end utiliza o `id` retornado pela resposta `201 Created`.
- **Valores monetários:** sempre inteiros em **centavos** (`INT`/`BIGINT` no MySQL, `Integer`/`Long` em Java).
- **Ausência de fallback silencioso:** quando `CONFIGURACAO.modoApi === 'http'`, qualquer falha de rede, timeout (`AbortError`) ou erro HTTP (`4xx`/`5xx`) lança `ErroAplicacao` e **jamais** grava ou lê de `localStorage`.
- **Respostas não-JSON em falhas de proxy/servidor (ex.: `502 Bad Gateway` HTML):** o `AdaptadorApiHttp` preserva o status HTTP real como `ErroAplicacao('ERRO_HTTP', ..., [], status)` em vez de mascarar como erro de rede.

---

## 2. Enums oficiais

| Enum | Valores aceitos | Observação |
| :--- | :--- | :--- |
| `CategoriaProfissional` | `JUNIOR`, `SENIOR`, `MASTER` | Adicionais de preço: `0`, `1000`, `2500` centavos |
| `ModalidadeAtendimento` | `BARBEARIA`, `DOMICILIO` | Local do atendimento |
| `StatusAgendamento` | `AGENDADO`, `ATENDIDO`, `CANCELADO` | Ciclo de vida do agendamento |
| `FormaPagamento` | `PIX`, `DINHEIRO`, `CARTAO_CREDITO`, `CARTAO_DEBITO` | Meio registrado no controle interno |
| `CategoriaServico` | `Corte`, `Barba`, `Combo`, `Química`, `Pacote`, `Outro` | Classificação de catálogo |

---

## 3. Especificação completa por endpoint

### 3.1. Agendamentos

| Método | Rota | Parâmetros | Request DTO | Response / Status | Regras de negócio |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/agendamentos` | Query: `data`, `status`, `modalidade`, `profissionalId`, `busca` | — | `200 OK` (`AgendamentoResponse[]`) | Filtragem opcional no servidor |
| `GET` | `/api/agendamentos/{id}` | Path: `id` | — | `200 OK` (`AgendamentoResponse`) / `404` | Busca individual |
| `POST` | `/api/agendamentos` | — | `AgendamentoRequest` | `201 Created` (`AgendamentoResponse`) / `400`, `404`, `409` | Valida campos, expediente `09:00`–`21:00`, conflito de horário, profissional ativo e categoria; calcula e grava snapshot de preço/duração |
| `PUT` | `/api/agendamentos/{id}` | Path: `id` | `AgendamentoRequest` | `200 OK` (`AgendamentoResponse`) / `400`, `404`, `409` | Bloqueado (`409 INTEGRIDADE`) se houver pagamento ativo; revalida expediente/conflito e recalcula snapshot |
| `DELETE` | `/api/agendamentos/{id}` | Path: `id` | — | `204 No Content` / `404`, `409` | Bloqueado (`409 INTEGRIDADE`) se houver pagamento ativo |
| `PATCH` | `/api/agendamentos/{id}/status` | Path: `id` | `{ "status": StatusAgendamento }` | `200 OK` (`AgendamentoResponse`) / `400`, `404`, `409` | Bloqueado para saída de `ATENDIDO` se pago (`409`); retorno para `AGENDADO` revalida conflito |

**Campos de `AgendamentoRequest`:**
- Obrigatórios: `clienteNome` (string 1..100), `servicoId` (string), `categoriaProfissional` (enum), `quantidade` (int 1..5), `prioridade` (int 0..5), `modalidade` (enum), `data` (`YYYY-MM-DD`), `horario` (`HH:mm`).
- Opcionais: `clienteId` (string | null), `telefone` (string ≤ 24), `profissionalId` (string | null), `adicionaisIds` (string[]), `observacoes` (string ≤ 500).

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
**Exemplo de resposta (`201 Created`):**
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
**Exemplo inválido (`POST /api/agendamentos` às `20:30` com serviço de 60 min → `409 Conflict`):**
```json
{
  "codigo": "FORA_EXPEDIENTE",
  "mensagem": "O atendimento deve ocorrer integralmente entre 09:00 e 21:00.",
  "detalhes": [{ "campo": "horario", "mensagem": "Horário fora do expediente da barbearia." }]
}
```

### 3.2. Clientes

| Método | Rota | Parâmetros | Request DTO | Response / Status | Regras de negócio |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/clientes` | Query: `busca` | — | `200 OK` (`ClienteResponse[]`) | Lista clientes |
| `POST` | `/api/clientes` | — | `ClienteRequest` | `201 Created` (`ClienteResponse`) / `400` | `nome` obrigatório (1..100); `email` opcional válido |
| `PUT` | `/api/clientes/{id}` | Path: `id` | `ClienteRequest` | `200 OK` (`ClienteResponse`) / `400`, `404` | Atualiza cadastro |
| `DELETE` | `/api/clientes/{id}` | Path: `id` | — | `204 No Content` / `404`, `409` | Bloqueado (`409 INTEGRIDADE`) se houver agendamentos vinculados |

### 3.3. Serviços e Adicionais

| Método | Rota | Parâmetros | Request DTO | Response / Status | Regras de negócio |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/servicos` | Query: `ativo`, `busca` | — | `200 OK` (`ServicoResponse[]`) | Lista serviços |
| `POST` | `/api/servicos` | — | `ServicoCreateRequest` | `201 Created` (`ServicoResponse`) / `400` | `precoCentavos >= 0`, `duracaoMinutos` entre `5` e `480`, nasce `ativo: true` |
| `PUT` | `/api/servicos/{id}` | Path: `id` | `ServicoUpdateRequest` | `200 OK` (`ServicoResponse`) / `400`, `404` | Atualiza preço, duração, categoria e flag `ativo` sem alterar snapshots históricos |
| `GET` | `/api/adicionais` | Query: `ativo` | — | `200 OK` (`AdicionalResponse[]`) | Lista adicionais |
| `POST` | `/api/adicionais` | — | `AdicionalCreateRequest` | `201 Created` (`AdicionalResponse`) / `400` | `precoCentavos >= 0`, `duracaoMinutos` entre `0` e `180` |
| `PUT` | `/api/adicionais/{id}` | Path: `id` | `AdicionalUpdateRequest` | `200 OK` (`AdicionalResponse`) / `400`, `404` | Atualiza adicionais e flag `ativo` |

### 3.4. Profissionais (Equipe)

| Método | Rota | Parâmetros | Request DTO | Response / Status | Regras de negócio |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/profissionais` | Query: `ativo` | — | `200 OK` (`ProfissionalResponse[]`) | Lista profissionais |
| `POST` | `/api/profissionais` | — | `ProfissionalCreateRequest` | `201 Created` (`ProfissionalResponse`) / `400` | `nome` e `categoria` obrigatórios; `especialidade` e `disponibilidade` opcionais |
| `PUT` | `/api/profissionais/{id}` | Path: `id` | `ProfissionalUpdateRequest` | `200 OK` (`ProfissionalResponse`) / `400`, `404`, `409` | Mudança de `categoria` bloqueada (`409 INTEGRIDADE`) com agendamentos `AGENDADO` vinculados |
| `DELETE` | `/api/profissionais/{id}` | Path: `id` | — | `204 No Content` / `404`, `409` | Bloqueado (`409 INTEGRIDADE`) com agendamentos vinculados |

### 3.5. Pagamentos e Financeiro

| Método | Rota | Parâmetros | Request DTO | Response / Status | Regras de negócio |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/pagamentos` | Query: `formaPagamento` | — | `200 OK` (`PagamentoResponse[]`) | Lista registros de pagamento |
| `POST` | `/api/pagamentos` | — | `{ agendamentoId, formaPagamento }` | `201 Created` (`PagamentoResponse`) / `400`, `404`, `409` | Somente para agendamento `ATENDIDO` sem pagamento ativo; `valorCentavos` calculado no servidor |
| `DELETE` | `/api/pagamentos/{id}` | Path: `id` | — | `204 No Content` / `404` | Remove (estorna) registro de pagamento |
| `GET` | `/api/financeiro/resumo` | Query: `dataInicio`, `dataFim` | — | `200 OK` (`ResumoFinanceiroResponse`) | Totais em centavos inteiros: `previstoCentavos`, `recebidoCentavos`, `pendenteCentavos`, `ticketMedioCentavos`, `quantidadePagamentos` |

---

## 4. Compatibilidade entre `AdaptadorApiLocal` e `AdaptadorApiHttp`

Ambos implementam exatamente os mesmos 20 métodos assíncronos, aceitam os mesmos objetos de filtro opcional e retornam os mesmos formatos de resposta e códigos de erro (`ErroAplicacao`). A validação real de `AdaptadorApiHttp` contra um servidor HTTP local (incluindo `200`, `201`, `204`, `400`, `404`, `409`, `502` HTML não-JSON, erro de rede `503`, `timeout` `504` e verificação de ausência de fallback para `localStorage`) é executada automaticamente em [testes/contrato-api-http.mjs](../testes/contrato-api-http.mjs).
