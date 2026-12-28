# SLO

Demo web disponível e íntegra (workflow de uptime confere HTTP 200 e
título), console silencioso, zero requisição externa, build e testes
verdes no HEAD e parâmetros dentro da validade. Sem servidor próprio,
não há SLO de API.

## Alerta por taxa de queima

Objetivo de disponibilidade da demonstração: 99% das verificações
horárias no mês, orçamento de erro de 1%. Queima de 6 ou mais em
janela longa de 24 h com janela curta de 1 h é incidente; 3 ou mais
em 72 h com 6 h é correção priorizada; 1 ou mais em 30 dias com 72 h
revisa o orçamento. Cálculo executável em `scripts/taxa-de-queima.mjs` e regra completa
em `docs/RUNBOOK.md`.

## Limitação adaptativa no cliente (ESP-10, A183), 2026-12-27

Ponto importado, separação entre divisor 220 e 210 e relatório de
hora extra rodam offline. Rede, só a consulta de atualização nas
Releases do GitHub ao abrir o app empacotado. Números desta decisão:
janela de 8 horas, fator 3, contadores em `freio-atualizacao.json`
na pasta de dados. Se o serviço recusar por cota ou sobrecarga, as
aberturas seguintes recusam aqui mesmo e a conferência de dezembro
segue completa. O freio mora em `src/lib/freioAtualizacaoRegimes.ts`
e é consultado em `electron/main.ts`.

## Alerta que chama uma pessoa (ESP-20), 2026-12-28

Chamar quem apura o ponto apenas quando um dia de dezembro cai no
regime errado e isso muda hora extra a pagar: vespera e dia do corte
entre divisor 220 e 210, jornada importada sem par de marcacao ou
relatorio que nao fecha com a soma dos dias. Dia comum ja classificado
certo nao interrompe ninguem. O chamado aponta funcionario, dia,
divisor aplicado e diferenca em minutos, porque a correcao e conferir
aquele dia especifico antes de fechar a folha do mes da virada.
