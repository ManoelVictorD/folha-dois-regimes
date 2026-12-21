# Dicionário de dados

| Campo | Tipo | Regra |
|---|---|---|
| `empresa` | texto até 120 | nome livre, fica local |
| `funcionarios[].nome` | texto até 80 | nome livre, fica local |
| `funcionarios[].salarioCentavos` | inteiro de centavos | salário mensal |
| `funcionarios[].ponto[]` | 31 dias na ordem | dia, minutos e tipo de dezembro/2026 |
| `ponto[].minutos` | inteiro 0 a 1440 | minutos trabalhados no dia |
| `ponto[].tipo` | enum | trabalho, repouso, feriado, falta, sem-registro |
| `parametros.diaCorte` | inteiro 2 a 31 | padrão 16, primeiro dia do regime novo |
| `parametros.jornadaSemanalAMin/BMin` | minutos inteiros | padrão 2640 (44h) e 2520 (42h) |
| `parametros.divisorA/divisorB` | inteiro 1 a 400 | padrão 220 e 210 |
| `parametros.repousosA/B/Mista` | inteiro 0 a 7 | padrão 1, 2 e 2 por semana |
| `parametros.diasEscala` | inteiro 1 a 7 | padrão 5, define a jornada do dia |
| `parametros.adicionalExtraBp` | bp inteiro | padrão 5000 (50,00%), conferir convenção |
| `parametros.toleranciaMin` | inteiro 0 a 240 | excesso diário até isto não vira extra |
| `parametros.fonte/atualizadoEm/validade` | texto e datas ISO | frescor obrigatório |
| `checklist[]` | descrição, responsável, feito | checklist do fechamento |

Dinheiro sempre em centavos inteiros, tempo em minutos inteiros e
percentual em pontos-base.
