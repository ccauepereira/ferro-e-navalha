# Requisitos, Regras de Negócio e Casos de Uso — Ferro & Navalha

## 1. Requisitos Funcionais (RF)

| ID | Módulo | Descrição |
| :--- | :--- | :--- |
| **RF01** | Roteamento | Disponibilizar navegação SPA por Hash Router em 7 rotas (`#/inicio`, `#/agenda`, `#/agendar`, `#/clientes`, `#/servicos`, `#/equipe`, `#/financeiro`), com suporte a Voltar/Avançar, título dinâmico, indicação de rota ativa e redirecionamento seguro de rotas inválidas. |
| **RF02** | Início | Exibir indicadores de atendimentos do dia, pendentes, concluídos, faturamento (previsto e recebido), ticket médio, lista de próximos atendimentos e acesso rápido a novo agendamento. |
| **RF03** | Agenda | Listar agendamentos com busca instantânea, filtros por data, profissional, situação e modalidade, além de ordenação por horário, cliente, prioridade, valor e mais recentes. |
| **RF04** | Agenda | Permitir edição, conclusão (`ATENDIDO`), reabertura/reativação (`AGENDADO`), cancelamento (`CANCELADO`), exclusão com modal próprio e exportação CSV. |
| **RF05** | Agenda | Exibir grade visual dos horários disponíveis (`09:00` às `20:30`, intervalos de 30 min) para a data e profissional filtrados, permitindo iniciar agendamento ao clicar em um horário livre. |
| **RF06** | Agendar | Permitir selecionar cliente cadastrado ou preencher manualmente (com opção de salvar novo cliente), escolher serviço principal, categoria do profissional, profissional responsável, quantidade de vagas (`1` a `5`), adicionais, prioridade (`0` a `5`), modalidade, data, horário e observações. |
| **RF07** | Agendar | Calcular em tempo real o valor estimado (em centavos inteiros) e a duração/horário de término previsto conforme as seleções do formulário. |
| **RF08** | Agendar | Validar todos os campos obrigatórios e limites, impedindo agendamentos fora do expediente (`09:00`–`21:00`) e conflitos de horário. |
| **RF09** | Clientes | Permitir cadastro, listagem, busca, edição, exclusão (apenas sem dependências), consulta de informações de contato e visualização do histórico de atendimentos. |
| **RF10** | Serviços | Permitir cadastro, listagem, busca, edição, ativação/desativação de serviços (preço, duração, categoria) e gerenciamento completo de adicionais, preservando o catálogo inicial demonstrativo. |
| **RF11** | Equipe | Permitir cadastro, listagem, edição (especialidade, categoria, disponibilidade), ativação/desativação, exclusão (sem dependências) e consulta de atendimentos por profissional. |
| **RF12** | Financeiro | Exibir valores previstos, recebidos, pendentes, ticket médio e contagem de pagamentos; permitir registro de pagamento (`Pix`, `Dinheiro`, `Cartão de crédito`, `Cartão de débito`), estorno controlado com modal próprio, filtro por período/forma e exportação CSV. |
| **RF13** | Interface | Permitir alternância entre tema claro (padrão) e tema escuro com persistência da preferência do usuário. |

---

## 2. Requisitos Não Funcionais (RNF)

| ID | Categoria | Descrição |
| :--- | :--- | :--- |
| **RNF01** | Arquitetura | Manter `src/` como fonte única de verdade modular (`src/html`, `src/css`, `src/js`), com geração automática e determinística de `dist/` (`index.html`, `style.css`, `script.js` e `autocontido.html`) via `scripts/build.mjs`. |
| **RNF02** | Compatibilidade | Funcionar em navegadores modernos e no GitHub Pages sem frameworks ou etapa de compilação. |
| **RNF03** | Integração | Isolar toda persistência atrás de contrato assíncrono substituível por API REST Java/Spring Boot sem reescrita de telas e sem fallback automático para `localStorage` no modo HTTP. |
| **RNF04** | Segurança | Não inserir entradas do usuário via `innerHTML`; neutralizar fórmulas em exportações CSV; validar regras em código independente da UI. |
| **RNF05** | Precisão | Representar todos os valores monetários internamente em centavos inteiros. |
| **RNF06** | Usabilidade e Estética | Preservar integralmente a identidade visual V3 (comercial, compacta, sem degradês decorativos, glassmorphism, emojis ou sidebar). |
| **RNF07** | Responsividade | Apresentar leitura e usabilidade íntegras em `1920×1080`, `1366×768`, `768×1024` e `375×812`, sem overflow horizontal da página. |
| **RNF08** | Acessibilidade | Navegação por teclado, link de pulo para conteúdo, `:focus-visible`, `aria-current="page"`, `aria-live`, `role="alert"` e `<dialog>` nativo acessível. |
| **RNF09** | Resiliência | Tratar graciosamente indisponibilidade ou corrupção do `localStorage`, exibir estados de carregamento e impedir envios duplicados. |

---

## 3. Regras de Negócio (RN)

| ID | Regra |
| :--- | :--- |
| **RN01** | **Fórmula de preço:** `valorCentavos = (servico.precoCentavos + categoriaProfissional.adicionalCentavos + soma(adicionais.precoCentavos)) * quantidade`, sempre em centavos inteiros. |
| **RN02** | **Fórmula de duração:** `duracaoMinutos = (servico.duracaoMinutos + soma(adicionais.duracaoMinutos)) * quantidade`, pois múltiplas vagas são atendidas em sequência. |
| **RN03** | **Expediente:** todo agendamento ativo deve iniciar a partir das `09:00` e encerrar até no máximo `21:00` (`inicio + duracao <= 21:00`). |
| **RN04** | **Conflito de horário:** dois agendamentos não cancelados na mesma data não podem sobrepor seus intervalos `[inicio, fim)` para o mesmo profissional (nem quando ambos estão sem profissional atribuído). |
| **RN05** | **Consistência profissional/categoria:** ao atribuir um profissional cadastrado, a categoria do agendamento deve coincidir com a categoria do profissional, e novos agendamentos só aceitam profissionais e serviços ativos. |
| **RN06** | **Data mínima:** novos agendamentos não podem ser criados em datas anteriores à data atual (edições preservam a data histórica caso não seja alterada). |
| **RN07** | **Integridade de cadastros vinculados:** clientes e profissionais com agendamentos vinculados não podem ser excluídos; a alteração de categoria de um profissional é bloqueada enquanto houver agendamentos `AGENDADO` vinculados. |
| **RN08** | **Integridade financeira:** somente atendimentos com situação `ATENDIDO` podem receber registro de pagamento; agendamentos com pagamento ativo não podem ser editados, reabertos, cancelados ou excluídos antes do estorno controlado. |
| **RN09** | **Preservação histórica de catálogo:** cada agendamento grava nome, duração e valor em centavos no momento do registro, evitando que alterações futuras no catálogo modifiquem o histórico financeiro. |

---

## 4. Casos de Uso (UC)

| ID | Caso de Uso | Ator | Fluxo Principal Resumido | Requisitos |
| :--- | :--- | :--- | :--- | :--- |
| **UC01** | Registrar agendamento | Recepcionista | Seleciona/informa cliente, serviço, categoria/profissional, adicionais, vagas, prioridade, modalidade, data e horário; sistema calcula valor/duração, valida expediente e disponibilidade, persiste e redireciona para Agenda. | RF06, RF07, RF08, RN01–RN06 |
| **UC02** | Gerenciar agenda do dia | Recepcionista | Filtra/busca/ordena atendimentos, inspeciona grade de horários disponíveis, conclui, edita, cancela, exclui via modal ou exporta CSV. | RF03, RF04, RF05 |
| **UC03** | Administrar clientes | Recepcionista | Cadastra, edita, busca clientes, consulta histórico inline e tenta exclusão respeitando integridade referencial. | RF09, RN07 |
| **UC04** | Manter catálogo de serviços e adicionais | Administrador | Cadastra, edita e ativa/desativa serviços e cuidados extras sem afetar atendimentos já registrados. | RF10, RN09 |
| **UC05** | Gerenciar equipe | Administrador | Cadastra/edita barbeiros (especialidade, categoria, disponibilidade), ativa/desativa e consulta atendimentos filtrados na Agenda. | RF11, RN05, RN07 |
| **UC06** | Controlar recebimentos | Recepcionista / Gestor | Filtra período, registra forma de pagamento de atendimentos concluídos, estorna registro via modal próprio e exporta relatório CSV. | RF12, RN08 |
| **UC07** | Acompanhar painel inicial | Gestor / Recepcionista | Consulta indicadores do dia, pendentes, concluídos, faturamento, ticket médio e acessa rapidamente novos agendamentos. | RF02 |
