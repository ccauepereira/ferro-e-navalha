# 10. Perguntas possíveis do professor

As respostas descrevem o código observado. Ajuste a explicação oral ao que você realmente compreende;
não afirme autoria individual ou conhecimento que não corresponda ao seu processo.

## Básicas (1–20)

1. **O que o sistema faz?** Gerencia clientes, equipe, catálogo, agendamentos, pagamentos e resumo financeiro.
2. **Que tecnologias aparecem?** Java 21, Spring Boot, JavaScript/HTML/CSS e Maven; Node executa scripts de teste/build.
3. **Onde fica a regra de horário?** Em specifications de disponibilidade de agendamento.
4. **O que faz um Controller?** Traduz rota e payload HTTP para uma operação de aplicação e retorna status/DTO.
5. **O que faz um Service?** Coordena um caso de uso, dependências de domínio e repositório.
6. **O que é Repository aqui?** Contrato interno de persistência; a implementação atual guarda dados em mapas.
7. **Onde os dados ficam?** Na memória da JVM e são perdidos quando o servidor reinicia.
8. **Por que centavos inteiros?** Evita erro de arredondamento binário em valores monetários.
9. **O que é DTO?** Objeto de transporte que representa JSON de entrada ou saída sem expor entidade diretamente.
10. **Por que usar enum?** Restringe status, modalidades e formas de pagamento a valores conhecidos.
11. **O que `Optional` comunica?** Que uma busca pode não encontrar registro.
12. **Para que serve `@Valid`?** Dispara as restrições declaradas no DTO antes de executar o método do Controller.
13. **Como o cliente chama a API?** `AdaptadorApiHttp` faz `fetch` para `/api` e traduz erros em `ErroAplicacao`.
14. **Há fallback offline para localStorage?** Não no modo HTTP; a falha é mostrada ao usuário.
15. **Quais são as sete telas?** Início, Agenda, Agendar, Clientes, Serviços, Equipe e Financeiro.
16. **Qual a função de um enum `StatusAgendamento`?** Representa estados permitidos do agendamento.
17. **Como a API reporta erro?** Como JSON `ErroResponse` com código, mensagem e detalhes.
18. **O que faz Maven?** Compila, resolve dependências, roda verificações e empacota a aplicação.
19. **O que é JaCoCo?** Ferramenta que mede linhas/instruções/branches executados pelos testes.
20. **Como abrir a aplicação?** `node scripts/build.mjs`, depois `./mvnw spring-boot:run` dentro de `backend/`.

## Intermediárias (21–40)

21. **Por que Controller não contém regra de negócio?** Para manter HTTP separado do caso de uso e facilitar testes.
22. **Por que interfaces de repositório se há uma implementação?** Desacoplam serviços da memória e preservam a fronteira de infraestrutura.
23. **Como o sistema bloqueia conflito de horário?** Verifica expediente/sobreposição e serializa a operação de checagem + gravação.
24. **Por que `ReadWriteLock` nos mapas?** Permite leituras concorrentes e protege mutações em cada repositório.
25. **O lock resolve concorrência entre duas instâncias?** Não; o lock existe numa JVM. Para múltiplas instâncias seria necessária coordenação externa.
26. **Para que serve a Factory do agendamento?** Centraliza criação com regras, cálculo e snapshots coerentes.
27. **Qual o papel da Strategy?** Isola cálculo de valor e duração numa política substituível.
28. **Como Specifications são usadas?** As regras de expediente e sobreposição compõem disponibilidade.
29. **O que os Adapter fazem?** Conectam contratos entre módulos sem fazer o consumidor conhecer a implementação interna.
30. **Por que DTOs separados de entidade?** O contrato externo pode validar e evoluir sem expor estado interno do domínio.
31. **Como validações HTTP e de domínio diferem?** DTO valida formato/limites; domínio protege invariantes em qualquer chamada.
32. **Como funciona a resposta de erro comum?** Advice global captura classes de erro e traduz para status e payload definidos.
33. **Como se impede que pagamento altere o preço do agendamento?** O backend busca o valor do agendamento atendido; request não aceita valor.
34. **O que é snapshot de adicional?** Cópia do nome/preço/duração aplicada no momento, sem depender de alterações futuras no catálogo.
35. **Como o resumo calcula recebido?** Filtra pagamentos pelo período associado ao agendamento e soma valores em centavos.
36. **Por que servir SPA e API na mesma origem?** Simplifica execução e elimina CORS para o uso integrado.
37. **Quando CORS ainda seria útil?** Se a interface e a API fossem servidas em origens diferentes; nesse caso também seria preciso configurar a URL-base da API. A entrega atual usa mesma origem.
38. **Como os DTOs JSON rejeitam campos extras?** Jackson está configurado para falhar quando recebe propriedade desconhecida.
39. **Como os testes HTTP são reais?** `@SpringBootTest(RANDOM_PORT)` sobe servidor e `TestRestTemplate` chama a porta.
40. **Como o teste de concorrência sincroniza chamadas?** Libera dois workers por `CountDownLatch` e confere um `201` e um `409`.

## Avançadas (41–50)

41. **Qual a região crítica do agendamento?** A sequência validar disponibilidade e persistir; ela precisa ser atômica dentro do processo.
42. **O que mudaria para persistência durável?** Implementar adaptadores concretos com transações e concorrência no banco, sem levar SQL ao domínio.
43. **Quais riscos da memória além da perda no restart?** Limite de RAM, dados sem compartilhamento entre instâncias e ausência de recuperação.
44. **Como justificar SOLID sem criar abstrações demais?** Apontar cada fronteira concreta: services dependem de repositórios, regra variável usa Strategy e módulos têm contratos.
45. **Por que as regras de disponibilidade são Specifications e não `if` no Controller?** Porque são regras de domínio reutilizadas no fluxo de negócio, independentes de HTTP.
46. **O que a cobertura de 85% prova?** Que linhas da área coberta executaram segundo JaCoCo; não prova cobertura de todos os cenários nem ausência de defeitos.
47. **Qual o limite do teste de lock atual?** Valida competição no processo/jVM; não é garantia distribuída e nem durabilidade.
48. **Por que DTO record não torna coleções profundamente imutáveis?** Record finaliza referências; uma lista contida ainda pode ser mutável, então o código deve copiar elementos mutáveis.
49. **Que papel a IA teve?** O histórico de uso deve ser explicado honestamente pelo estudante; testes e revisão do código são evidências, não prova de autoria.
50. **Como preservar o trabalho do Ariel na integração?** A fonte visual continua em `src/html` e `src/css`; só selecionamos o adaptador HTTP e empacotamos os artefatos gerados.
