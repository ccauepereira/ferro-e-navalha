# Git, automação e fluxo de trabalho

## Fonte e artefatos

`src/` é a fonte de verdade do front-end. `node scripts/build.mjs` gera `dist/index.html`, `dist/style.css`, `dist/script.js` e `dist/autocontido.html`. `scripts/servir-local.sh` executa o build e inicia o backend. Maven inclui `dist/` como `/static` dentro do JAR. Os arquivos gerados não devem ser editados manualmente.

## Automação de qualidade

`./mvnw clean verify` compila, executa testes, gera cobertura JaCoCo e roda Checkstyle, PMD e SpotBugs. O wrapper fixa a versão de Maven usada sem depender de instalação global. Os testes de arquitetura fazem parte da suíte JUnit. Scripts Node separados cobrem a fonte do frontend e o contrato do adapter.

## Histórico e autoria

O resultado final deve manter `13fd8c0` (Ariel) como ancestral da `main`, junto ao histórico já existente. A integração usa merge normal e avanço rápido quando cabível, sem rebase, squash ou force push. Semelhança de conteúdo não substitui ancestry; verifique com `git log --graph --all` e `git merge-base --is-ancestor 13fd8c0 origin/main` após publicar.

As instruções P4.4 autorizam commits, push e integração depois das verificações. Os commits originais permanecem com seus autores; commits de integração não reescrevem essa autoria.

## CI, build e deploy

Não há workflow versionado em `.github/workflows/`. `scripts/servir-local.sh` é execução local, não deploy. Nesta etapa não se inicia MySQL nem se publica ambiente. Os resultados finais, cobertura, hash e estado de integração ficam em [`../estudo/09-ferramentas.md`](../estudo/09-ferramentas.md).
