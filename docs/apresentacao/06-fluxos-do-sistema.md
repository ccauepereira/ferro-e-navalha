# 6. Fluxos completos

## Inicialização

`FerroENavalhaApplication.main` chama Spring Boot; a varredura registra componentes; configuração
fornece as políticas e o relógio; o servidor abre a porta configurada. O navegador solicita `/`, e o
servidor entrega o artefato estático gerado de `dist/`. O JavaScript seleciona `AdaptadorApiHttp` e
carrega os dados por `/api`.

## Cadastros

Cadastro de cliente: formulário → `FachadaBarbearia` → `AdaptadorApiHttp.criarCliente` →
`POST /api/clientes` → `ClienteController` valida `ClienteRequest` → `ClienteService` chama a fábrica de
domínio/`ClienteRepository` → memória → `ClienteResponse` → `201` com ID do servidor.

Profissional percorre `ProfissionalController`, `ProfissionalService`, domínio e repositório. Cadastro
de serviço percorre `ServicoController`, `ServicoService`, `Servico` e `ServicoRepository`. Nenhuma
regra comercial definitiva é decidida no navegador quando `modoApi` é `http`.

## Agendamento e conflito

```mermaid
sequenceDiagram
    participant UI as Formulário
    participant JS as Fachada + AdaptadorApiHttp
    participant C as AgendamentoController
    participant S as AgendamentoService
    participant F as FabricaAgendamento
    participant P as Specification + Strategy
    participant R as Repositórios em memória
    UI->>JS: criar agendamento
    JS->>C: POST /api/agendamentos
    C->>C: @Valid no DTO
    C->>S: comando com campos de negócio
    S->>R: resolver cliente, serviço, profissional e adicionais
    S->>F: criar com entidades resolvidas e data/relógio
    F->>P: expediente, sobreposição e cálculo
    P-->>F: permitido + valor/duração
    F-->>S: agregado com snapshots
    S->>R: salvar atomicamente dentro do lock
    R-->>S: cópia persistida
    S-->>C: agendamento criado
    C-->>JS: 201 + DTO de resposta
    JS-->>UI: dados para renderização
```

Se houver sobreposição, `EspecificacaoSemSobreposicao` gera conflito de domínio; se exceder o horário
de atendimento, `EspecificacaoDentroDoExpediente` informa fora do expediente. `TratadorGlobalExcecoes`
converte em HTTP 409 e JSON estruturado. O serviço executa verificação e inserção na mesma seção
crítica para evitar duas reservas simultâneas do mesmo intervalo.

## Cálculo e snapshot

`PoliticaCalculoPadraoBarbearia` calcula valor e duração a partir do serviço, categoria, quantidade,
prioridade, modalidade e adicionais. `FabricaAgendamento` guarda snapshots dos dados de adicionais
usados, preservando o preço/duração aplicados naquele agendamento mesmo se o catálogo mudar.
Valores monetários são centavos inteiros.

## Conclusão, pagamento e resumo

O operador chama `PATCH /api/agendamentos/{id}/status` com `ATENDIDO`. O service valida a transição e
impede alterações incompatíveis com pagamentos existentes. `POST /api/pagamentos` envia apenas ID do
agendamento e forma; o backend obtém o valor do atendimento concluído, registra pagamento e data. O
resumo `GET /api/financeiro/resumo` filtra por período e `CalculadoraFinanceira` calcula previsto,
recebido, pendente, ticket médio e quantidade.

## Erros

Falhas de DTO são convertidas em `ValidacaoException` pela camada global; ausências em
`RecursoNaoEncontradoException`; regras violadas em conflito de negócio. `TratadorGlobalExcecoes`
uniformiza os códigos HTTP e `ErroResponse`. O adaptador HTTP lê a resposta; em rede indisponível
mostra erro ao usuário e não consulta armazenamento local.
