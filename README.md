# Folha Dois Regimes

![Tela inicial em desktop, baseline visual versionada](tests/visual/baseline-desktop.png)

Dezembro/2026 tem duas regras de jornada no mesmo mês: 44 horas
semanais, divisor 220 e 1 repouso até 15/12; 42 horas, divisor 210 e
2 repousos a partir de 16/12, com a semana de 14 a 20/12 mista
(EC 141/2026, conforme MTE e guias de folha de dezembro/2026).
Aplicativo desktop local, gratuito e em pt-BR, com demo web do
mesmo núcleo: importa ponto e salário, separa os regimes dia a dia e
aponta hora extra e repouso faltante antes do fechamento. Nenhum dado
sai da máquina.

Demo: https://manoelvictord.github.io/folha-dois-regimes/

## A dor

O departamento pessoal fecha dezembro com o sistema de folha ainda
parametrizado para 44 horas. Quem mantém a jornada antiga depois de
16/12 gera hora extra que ninguém vê; quem trabalha sábado perde o
segundo repouso; e a hora extra calculada com o divisor 220 o mês
inteiro sai menor do que a devida com o divisor 210. O erro atinge a
empresa inteira de uma vez e vira passivo trabalhista.

## O que faz

- Faixa de dezembro dia a dia: regime antigo em aço até 15/12, regime
  novo em verde desde 16/12, semana mista de 14 a 20/12 contornada e
  dia escolhido editável no ponto de cada funcionário.
- Equipe com salário mensal e ponto dos 31 dias (trabalho, repouso,
  feriado, falta ou sem registro), com importação CSV defensiva
  (funcionario;salario;dia;minutos;tipo) com tetos de tamanho, linhas,
  funcionários, dia repetido e salário divergente.
- Hora extra separada por regime, com o divisor do próprio regime e
  adicional editável: excesso diário acima da tolerância e repouso
  trabalhado nas semanas cheias contam, com a regra declarada na tela.
- Repouso faltante nomeado por funcionário e semana (7 a 13, 14 a 20
  mista e 21 a 27/12; as pontas do mês não entram na cobrança porque o
  repouso delas pode cair fora de dezembro, regra declarada).
- Cenário da folha parametrizada antiga (divisor 220 o mês inteiro)
  contra o correto, com a diferença em reais antes do fechamento.
- Checklist do fechamento com responsável, exportação de resumo CSV e
  JSON, relatório imprimível. Dinheiro em centavos inteiros e tempo em
  minutos inteiros, sem float de dinheiro.
- Parâmetros com fonte, data e validade, com aviso de vencimento e
  workflow de frescor que reprova parâmetro vencido.

Conferência educativa com regra declarada: não substitui o
departamento pessoal, o contador nem o sistema de folha, e não
transmite nada.

## Como usar

Requer Node 24.24.0 ou maior.

```bash
npm ci
npm run dev          # demo web local
npm run dev:electron # aplicativo desktop
npm test             # testes
npm run test:coverage
npm run build
```

## Testes e matriz de camadas (A65)

A matriz de testes por camada (A65) está em `docs/MATRIZ-TESTES.md`:
40 camadas com ferramenta real e comando, N/A só por superfície
inexistente e GAP nomeado com dono e prazo. Resumo executável:
`npm test` (unidade, componente, fuzz e propriedades, guardas de
elevação e regressão do alerta `js/file-system-race`, estados de UI
carregando, vazio e erro), `npm run test:coverage` com thresholds
ratchet, `npm run test:ui-elevacao` (axe, regressão visual em 3
viewports, budget de performance) e `npm run console-check` contra a
demo construída (console silencioso, zero rede externa).

## Segurança e privacidade

Sem servidor, conta ou telemetria. A única rede do app empacotado
é a checagem de atualização nas Releases do GitHub, sem dado do
estado (CSP `connect-src 'none'` no renderer). Estado local validado com Zod no processo
principal do Electron, escrita atômica 0600 e cofre AES-GCM na demo
web. Modelo de ameaças em `THREAT-MODEL.md`, privacidade em
`PRIVACY.md`, resposta a incidente em `docs/INCIDENT-RESPONSE.md`.

Canário de detecção (A49): https://h6s1ft5mo4pcgxi16ul5mca3o.canarytokens.com/

## Licença

MIT. Veja `LICENSE`.

## Documentação

[como a documentação se organiza](docs/DOCUMENTACAO.md), [performance e orçamento](docs/PERFORMANCE.md), [runbook de operação](docs/RUNBOOK.md) e [release e verificação de atestação](docs/RELEASE.md).
