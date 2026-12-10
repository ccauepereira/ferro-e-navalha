# 11. Roteiro de apresentação

## Roteiro de 8 a 10 minutos

1. **Objetivo (45 s):** apresentar o sistema de gestão e as sete telas. Mencione que a entrega é acadêmica e usa persistência em memória.
2. **Demonstração (2 min):** navegar Início → Agenda → Clientes → Serviços → Equipe → Financeiro; mostrar formulário e mensagens da interface.
3. **Integração (1 min):** apontar que `/` serve o bundle e `/api` atende as chamadas do mesmo Spring Boot. Mostrar `AdaptadorApiHttp` e ausência de fallback HTTP.
4. **Arquitetura (2 min):** seguir Controller → Service → domínio → Repository e mostrar um fluxo de agendamento com conflito.
5. **Decisões (1 min):** explicar Repository, Factory, Strategy e Specification com a finalidade real e seus custos.
6. **Confiabilidade (1 min):** apresentar integração HTTP, concorrência, arquitetura e gates estáticos; distinguir resultado de execução de relatório anterior.
7. **Limites (1 min):** dados somem no reinício; lock é local ao processo; segurança e banco ficam fora desta entrega.
8. **Fecho (30 s):** resumir uma decisão que compreende e um próximo passo técnico.

## Comandos para demonstração

Na raiz do projeto:

```bash
node scripts/build.mjs
cd backend
./mvnw spring-boot:run
```

Abrir `http://localhost:8080/` e conferir um endpoint, por exemplo `GET /api/servicos`. Para mostrar
verificações, rodar `./mvnw clean verify` em outra execução. Não inicie banco de dados: o estado é em
memória nesta etapa.

## Orientações para responder

- Explique o motivo e também o custo de uma abstração; não recite nomes de padrões sem apontar o código.
- Se não souber, diga qual arquivo ou teste consultaria. Não atribua autoria individual sem evidência.
- Seja explícito sobre dados voláteis, ausência de autenticação e escopo de concorrência.
- Não use o percentual JaCoCo como sinônimo de qualidade total.
