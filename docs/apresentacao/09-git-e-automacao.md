# 9. Git, automação e fluxo de trabalho

## Fonte e artefatos

`src/` é a fonte de verdade do front-end. `node scripts/build.mjs` gera `dist/index.html`,
`dist/style.css`, `dist/script.js` e `dist/autocontido.html`. `scripts/servir-local.sh` executa o build
e inicia o backend. Maven inclui `dist/` como `/static` dentro do JAR. Os arquivos gerados não devem
ser editados manualmente.

## Automação de qualidade

`./mvnw clean verify` compila, executa testes, gera cobertura JaCoCo e roda Checkstyle, PMD e SpotBugs.
O wrapper fixa a versão de Maven usada sem depender de instalação global. Os testes de arquitetura
fazem parte da suíte JUnit. Scripts Node separados cobrem a fonte de front-end e o contrato do adaptador.

## Estado do trabalho e colaboração

O trabalho é feito em `feature/backend-java`. Alterações locais preexistentes do P2 devem ser mantidas;
esta tarefa não cria commit, não faz push e não mescla branches. A integração de UI modifica apenas a
configuração do adaptador e a composição/build do servidor; os arquivos de visual do Ariel em
`src/html/` e `src/css/` permanecem preservados.

O prompt recebido não listava arquivos de workflow GitHub existentes; a auditoria confirmou que não há
workflow versionado em `.github/workflows/` nesta árvore. Portanto não se atribui CI inexistente ao
projeto.

## Rotina reprodutível

1. Faça alterações na fonte correta (`src/` para interface e `backend/src/` para Java).
2. Gere `dist/` com Node.
3. Execute suites Node e `./mvnw clean verify`.
4. Inspecione `git status --short` e revise apenas os arquivos da tarefa.
5. Não commite, publique nem faça merge sem decisão explícita da equipe.
