# 1. Visão geral

## O que o sistema faz

Ferro & Navalha é uma aplicação web de gestão de barbearia. A interface mantém sete telas (Início,
Agenda, Agendar, Clientes, Serviços, Equipe e Financeiro); o servidor Java concentra as validações e
regras de negócio definitivas. O contrato HTTP está em [`../openapi.yaml`](../openapi.yaml).

O backend é um monólito modular Spring Boot. Os registros vivem em coleções na memória do processo.
Ao reiniciar o servidor, clientes, profissionais, serviços cadastrados, agendamentos e pagamentos são
perdidos. Essa limitação é intencional e definitiva para esta entrega; não há banco de dados.

## Peças e comunicação

```mermaid
flowchart LR
    Pessoa --> SPA[Front-end: HTML, CSS e JavaScript]
    SPA --> Adapter[AdaptadorApiHttp: /api]
    Adapter --> Controllers[Controllers Spring]
    Controllers --> Services[Casos de uso / Services]
    Services --> Domain[Domínio e regras]
    Services --> Repositories[Interfaces Repository]
    Repositories --> Memory[Implementações em memória]
    Memory --> Services
    Services --> Controllers
    Controllers --> Adapter
```

O Spring Boot também serve `dist/index.html`, `dist/script.js` e `dist/style.css` no mesmo host da
API. `src/` continua sendo a fonte do front-end; o Maven copia o `dist/` gerado para os recursos
estáticos do artefato. O adaptador HTTP não faz fallback silencioso para `localStorage`. A preferência
visual (tema) permanece local no navegador.

## Contrato e módulos

Há 24 operações REST em 14 caminhos: agendamentos (6), clientes (4), serviços (3), adicionais (3),
profissionais (4), pagamentos (3) e resumo financeiro (1). Dinheiro trafega em centavos inteiros.
Controllers convertem HTTP em chamadas de aplicação; entidades de domínio não são usadas como DTOs.

## Execução integrada

Na pasta `backend/`, após construir o front-end:

```bash
cd ..
node scripts/build.mjs
cd backend
./mvnw spring-boot:run
```

A aplicação fica em `http://localhost:8080/`; API em `http://localhost:8080/api`. Para um pacote
executável: `./mvnw clean package` e `java -jar target/ferro-e-navalha-backend-0.1.0-SNAPSHOT.jar`.
O build Maven pressupõe que o diretório `dist/` foi gerado antes.

## Limitações conhecidas

- Dados são voláteis e compartilhados apenas enquanto um processo está ativo.
- A sincronização é local ao processo; não coordena várias instâncias.
- Não há autenticação/autorização nesta etapa acadêmica.
- O E2E Playwright depende de Chromium e do pacote Playwright instalado no ambiente.
