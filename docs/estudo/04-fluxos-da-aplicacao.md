# Fluxos da aplicação do evento à resposta

Os diagramas descrevem a versão integrada: JavaScript puro → `AdaptadorApiHttp` → Controller → Service → domínio/Repository → DTO de resposta → DOM. Essa forma é típica, mas views locais de filtros/tema não passam por HTTP. A prévia de preço no formulário é local; a persistência e o preço definitivo são do backend.

## 1. Inicialização e carga

```mermaid
sequenceDiagram
    participant N as Navegador
    participant S as Servidor Spring
    participant M as main/Contexto Spring
    participant JS as ControladorAplicacao
    participant F as FachadaBarbearia
    participant A as AdaptadorApiHttp
    N->>S: GET /
    S-->>N: dist/index.html + CSS/JS
    N->>M: Java já iniciou SpringApplication.run
    JS->>F: iniciar/carregarTudo
    F->>A: listar recursos
    A->>S: GET /api/clientes, serviços, equipe, agenda, pagamentos
    S-->>A: JSON
    A-->>F: dados tipados pelo contrato
    F-->>JS: estado
    JS->>N: renderizar views e cartões
```

Ponto inicial Java: `FerroENavalhaApplication.main`; inicialização frontend: `iniciarAplicacao()` ao fim de `src/js/principal.js`. O controller pode servir o bundle estático da mesma origem. Ver [`06-fluxos-do-sistema.md`](../apresentacao/06-fluxos-do-sistema.md).

## 2. Cadastro de cliente

```mermaid
sequenceDiagram
    participant U as Formulário de clientes
    participant C as ControladorAplicacao
    participant F as FachadaBarbearia
    participant A as AdaptadorApiHttp
    participant H as ClienteController
    participant S as ClienteService
    participant R as ClienteRepositoryMemoria
    U->>C: submit + preventDefault
    C->>F: salvarCliente(dados)
    F->>A: criarCliente
    A->>H: POST /api/clientes (ClienteRequest JSON)
    H->>S: criar
    S->>R: inserir entidade Cliente
    R-->>S: cliente guardado
    S-->>H: Cliente
    H-->>A: 201 + ClienteResponse
    A-->>F: JSON com id do servidor
    F-->>C: recarrega estado
    C-->>U: view atualizada
```

Arquivo de evento: `src/js/principal.js`; service usa factory de domínio/`ClienteRepository`; memória não persiste ao desligar processo.

## 3. Cadastro de serviço

Fluxo real: formulário e listener `configurarEventosServicos` → fachada/adapter → `POST /api/servicos` → `ServicoController.criar` (`@Valid ServicoCreateRequest`) → `ServicoService.criar` → `Servico.criar` (valida nome/preço/duração) → `ServicoRepository.inserir` → `ServicoResponse` e 201 → fachada recarrega catálogo → `ViewServicos.renderizar`.

Adicional usa módulo/endpoint `/api/adicionais`, `AdicionalController` e `AdicionalService`; não confundir adicional com serviço nem com snapshot histórico de agendamento.

## 4. Criação do agendamento e cálculo autoritativo

```mermaid
sequenceDiagram
    participant D as DOM/form
    participant V as ViewFormularioAgendamento
    participant C as ControladorAplicacao
    participant F as FachadaBarbearia
    participant A as AdaptadorApiHttp/Serializer
    participant H as AgendamentoController
    participant S as AgendamentoService
    participant B as FabricaAgendamento
    participant P as Specifications + Strategy
    participant R as Repositories de memória
    D->>V: submit; ler rádio/checkbox via querySelectorAll
    V->>C: dados + prévia local por dataset.preco
    C->>F: salvarAgendamento
    F->>A: criarAgendamento (sem valor calculado no DTO)
    A->>H: POST /api/agendamentos
    H->>S: Request validado → ComandoAgendamento
    S->>R: resolve IDs de cliente/serviço/profissional/adicionais
    S->>B: criar dados normalizados
    B->>P: validar expediente/disponibilidade e calcular valor/duração
    P-->>B: aceito + Dinheiro + Duracao
    B-->>S: Agendamento com snapshots
    S->>R: inserir dentro de seção sincronizada
    R-->>H: cópia persistida
    H-->>A: 201 + AgendamentoResponse
    A-->>F: resultado autoritativo
    F-->>V: recarrega estado; limpa formulário
    V-->>D: foco no nome e preço volta ao default
```

A `dataset.preco` alimenta apenas a prévia. `SerializadorDtoHttp.agendamento` omite preço/status/id de criação. `PoliticaCalculoPadraoBarbearia` calcula preço/duração do backend.

## 5. Verificação de conflito de horário

Fluxo de criação/edição: `AgendamentoService.criar/atualizar` chama `SincronizadorOperacoesCriticas.executar`; dentro da seção, `montarEValidar` pede horário disponível às Specifications, que examinam agendamentos do profissional/data. Sobreposição lança `ConflitoNegocioException`; `TratadorGlobalExcecoes` converte para 409; adapter lança `ErroAplicacao`; UI mostra mensagem e não renderiza inclusão. Horários adjacentes são aceitos conforme `IntervaloHorario`.

Não há transação de banco. O lock coordena threads dentro de uma JVM; não coordena múltiplos processos.

## 6. Edição

`ViewAgenda` dispara ação delegada → `ControladorAplicacao.tratarAcaoAgenda` confirma que não há pagamento → `ViewFormularioAgendamento.preencherParaEdicao` recupera dados → submit chama `FachadaBarbearia.salvarAgendamento(dados,id)` → serializador → `PUT /api/agendamentos/{id}` → Controller → Service busca versão anterior, valida vínculo, refaz domínio/disponibilidade/fórmula mantendo ID/status/criação → Repository atualiza → Response → renderização. Item pago precisa ser estornado antes.

## 7. Exclusão

Clique em Excluir → `ViewModalConfirmacao.abrir` com texto DOM seguro → só depois da confirmação `tratarAcaoAgenda` chama fachada → `DELETE /api/agendamentos/{id}` → `AgendamentoService.excluir` confere existência e pagamento → repository remove → 204 → recarga/DOM remove o `<article>`. Cancelar/fechar modal não chama API.

## 8. Conclusão do atendimento

Botão delegado `alternar` → request `PATCH /api/agendamentos/{id}/status` com `ATENDIDO` ou retorno para `AGENDADO` → Controller/Service → entidade `Agendamento.alterarStatus` aplica transição e verifica pagamento; se reativar, nova disponibilidade é checada → Repository atualiza → resposta → a view reconstrói o artigo e aplica `classList.toggle('concluido', status === 'ATENDIDO')`.

## 9. Pagamento/estorno

```mermaid
sequenceDiagram
    participant UI as Financeiro
    participant A as AdaptadorApiHttp
    participant C as PagamentoController
    participant S as PagamentoService
    participant AR as AgendamentoRepository
    participant PR as PagamentoRepository
    UI->>A: registrar pagamento (agendamentoId, formaPagamento)
    A->>C: POST /api/pagamentos
    C->>S: registrar
    S->>AR: buscar agendamento concluído
    S->>PR: garantir que não exista pagamento ativo e inserir preço do agendamento
    PR-->>C: Pagamento
    C-->>UI: 201 + PagamentoResponse
    UI->>A: DELETE /api/pagamentos/{id} para estornar
    A->>C: DELETE
    C->>S: estornar
    S->>PR: excluir pagamento
    C-->>UI: 204
```

O corpo de pagamento não escolhe valor. Para estornar, identifique o pagamento e seu vínculo. E2E 11 exercita inclusão e estorno.

## 10. Resumo financeiro

Financeiro seleciona período → `FinanceiroService.obterResumo` filtra agendamentos/pagamentos em memória → `CalculadoraFinanceira.calcularResumo` agrega centavos em previsto, recebido, pendente, ticket e contagem → `FinanceiroController` converte `ResumoFinanceiroResponse` → JSON → `AdaptadorApiHttp`/`FachadaBarbearia` → `ViewFinanceiro.renderizar` atualiza os indicadores com `textContent`.

## Tratar erro em qualquer fluxo

DTO inválido (`@Valid`) → handler global 400; ID ausente → exceção 404; indisponibilidade/regra conflitante → 409; erro não mapeado → 500 sanitizado. O adapter lê JSON, transforma resposta não-2xx em `ErroAplicacao`; timeout vira 504 e rede indisponível 503. Não faz fallback para armazenamento local em modo HTTP.
