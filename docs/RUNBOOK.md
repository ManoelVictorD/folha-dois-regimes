# Operação da Folha Dois Regimes

Dezembro de 2026 tem duas regras de jornada no mesmo mês, e este
aplicativo existe para não deixar a folha misturar as duas: até 15/12
valem 44 horas semanais, divisor 220 e um repouso; a partir de 16/12,
42 horas, divisor 210 e dois repousos, com a semana de 14 a 20/12
mista, conforme a EC 141/2026 e os guias de folha do mês. Desktop
local com demo web do mesmo núcleo; dado de folha não sai da máquina.

## A fronteira que concentra os defeitos

Quase todo erro plausível mora na virada: hora extra calculada com o
divisor do regime errado, repouso contado duas vezes na semana mista,
ou a regra nova aplicada retroativamente ao mês inteiro. Por isso o
diagnóstico de qualquer relato começa perguntando em qual lado do dia
16 o lançamento cai e qual divisor a tela mostrou. A regra vive em
`src/lib/core.ts`, a entrada é validada em `src/lib/validate.ts` e a
ponte entre tela e processo principal é conferida por
`scripts/ipc-real-check.mjs`, que existe porque IPC quebrado já
fingiu ser erro de cálculo em projeto irmão.

## Subir demo e desktop

`npm run dev` para a demo em trabalho, `npm run build:web` para o
pacote do `pages.yml`. Desktop com `npm run dev:electron`, que compila
o processo principal antes de abrir. `npm run dist` gera AppImage e
deb só localmente; release pública sai pelo `release.yml` com somas e
atestação. Lint, testes de `src/lib/__tests__/` e
`npm run console-check` verdes são pré-condição de qualquer subida,
porque console com mensagem na demo já foi sinal de cálculo quebrado
silencioso.

## Saúde, além da página no ar

`uptime.yml` e o objetivo de 99% em `docs/SLO.md` cobrem a demo, que
não faz requisição externa. A saúde que importa mesmo é aritmética:
mantenha um caso sintético de dezembro inteiro com a semana mista e
confira os dois divisores e os dois repousos a cada release. Se a
fonte oficial corrigir a interpretação da EC 141/2026, o texto e a
regra mudam juntos no mesmo commit, com a fonte citada; regra nova
com texto velho é incidente de conteúdo.

## Sintomas frequentes

- Hora extra menor que o esperado na segunda metade do mês: confira
  se o divisor 210 foi aplicado e se o lançamento não caiu antes do
  dia 16 por data de pagamento em vez de competência.
- Repouso faltando na semana de 14 a 20/12: reproduza a semana isolada
  no núcleo e rode os testes; a semana mista tem caso próprio e ele
  não pode regredir.
- Tela congela ao importar: olhe a ponte IPC com
  `node scripts/ipc-real-check.mjs` antes de suspeitar da regra.
- Estado salvo não abre na versão nova: migração com cópia de
  segurança do cofre em `src/lib/cofre.ts`, nunca descarte silencioso.

## Voltar atrás sem perder a folha

Rollback de demo e de pacote pelo caminho de `docs/ROLLBACK.md`,
preservando os arquivos locais. Se o defeito foi de cálculo, a versão
corrigida sai com nota no CHANGELOG nomeando o período e o divisor
afetados, para o departamento pessoal refazer só o trecho errado.
Tag publicada permanece intocada.

## Para quem escalar

O mantenedor é o responsável. Escala imediata por issue de alerta:
divisor trocado em uso real, interpretação oficial nova da EC
141/2026, vazamento de dado de folha ou pacote divergente do código.
Canal privado de `SECURITY.md` para segurança, e relato sempre com
valores sintéticos, nunca com a folha verdadeira de uma empresa.
