# Produto: Folha Dois Regimes

Dor: dezembro/2026 tem duas jornadas no mesmo mês, 44 horas e divisor
220 até 15/12, 42 horas e divisor 210 desde 16/12, com semana mista
de 14 a 20/12 (EC 141/2026, conforme MTE e guias de folha de
dezembro/2026). O sistema de folha parametrizado para a regra antiga
fecha o mês com hora extra invisível, repouso faltante e divisor
errado para a equipe inteira. O produto importa ponto e salário,
separa os regimes dia a dia, nomeia hora extra e repouso faltante por
funcionário e mostra a diferença de manter o divisor antigo. Desktop
local, dados só no aparelho, conferência com ressalva do departamento
pessoal e sem transmissão.

## Produto, persona e métricas (ESP-01)

Jobs-to-be-done (JTBD): Quando fecho a folha de dezembro/2026, quero separar os dois regimes dia a dia e ver hora extra e repouso faltante por funcionário, para corrigir escala e divisor antes de pagar.

Métrica North Star: Fechamentos de dezembro conferidos com checklist completo e nenhuma pendência sem nome, medidas localmente.

Métrica de guarda: Nenhuma pendência passa sem funcionário e semana nomeados e nenhum dado sai do aparelho.

Critério de aceite: fluxo principal funciona como documentado, com estados de erro claros, acessível por teclado com foco visível e movimento reduzido, e regressão coberta por teste automatizado no CI.

## Arvore de oportunidade e solucao (OST) e North Star (ESP-01, 2026-12-24)

North Star (definicao registrada, sem telemetria afirmada; nenhuma coleta nova e prometida nem medida aqui): fechamentos de dezembro de 2026 conferidos com os dois regimes separados dia a dia e nenhuma hora extra ou repouso faltante sem funcionario e semana nomeados.

Oportunidades (dor real, antes de solucao):
1. O sistema de folha parametrizado para 44 horas fecha dezembro inteiro com divisor 220, e a hora extra apos 16/12 sai menor que a devida com divisor 210.
2. Quem mantem a jornada antiga depois de 16/12 gera hora extra invisivel para a equipe inteira.
3. Quem trabalha sabado perde o segundo repouso semanal do regime novo sem ninguem nomear a semana.
4. A semana mista de 14 a 20/12 mistura os dois regimes e a planilha trata o mes como regra unica.

Solucoes comparadas para essas oportunidades:
- Desktop local que importa ponto e salario, separa regimes dia a dia na faixa de dezembro, nomeia hora extra e repouso faltante por funcionario e semana e compara o cenario do divisor antigo: adotada. Motivo: mostra a diferenca em reais antes do fechamento, sem dado sair da maquina.
- Correcao automatica da parametrizacao no sistema de folha do cliente: descartada. Motivo: cada sistema e um mundo e mexer na folha alheia e responsabilidade do DP; conferencia nao parametriza.
- Tabela estatica explicando os dois regimes: descartada. Motivo: explicacao sem o ponto da equipe nao nomeia quem perdeu repouso nem quanto de hora extra nasceu.
- Conferencia de outros meses de transicao futura: adiada. Motivo: a dor datada e dezembro de 2026; generalizar so com nova transicao real e regra declarada.

Teste de suposicao: Hipotese: se pelo menos 8 em cada 10 usuarios de teste apontarem, no exemplo, um funcionario com repouso faltante e a semana correspondente, a faixa dia a dia esta legivel; abaixo disso, reforcar nomeacao antes de nova funcao. Limiar e hipotese, sem amostra medida.

## Kano (ESP-01, 2026-12-24)

Classificacao como hipotese de produto, sem amostra de usuarios e sem nenhum coeficiente inventado (nada de satisfacao ou insatisfacao numerica sem pesquisa). Regras: funcionalidade Obrigatória incompleta reprova o lancamento; item Indiferente ou Reversa so entra com justificativa registrada na tabela, nunca por inercia.

| Funcionalidade real ou candidata | Classe Kano | Justificativa |
|---|---|---|
| Regimes separados dia a dia: 44 horas e divisor 220 ate 15/12, 42 horas e divisor 210 desde 16/12 | Obrigatória | Misturar os regimes e o erro que o produto existe para revelar. |
| Hora extra separada por regime, com divisor do proprio regime | Obrigatória | Divisor unico subpaga a segunda metade do mes. |
| Repouso faltante nomeado por funcionario e semana, com semana mista declarada | Obrigatória | Passivo sem nome nao se corrige na escala. |
| Dado de ponto e salario so no aparelho, sem transmissao | Obrigatória | Folha de equipe inteira nao vai para servidor alheio. |
| Cenario do divisor 220 o mes inteiro contra o correto, diferenca em reais | Unidimensional | Quanto mais visivel a diferenca, mais rapida a correcao. |
| Checklist do fechamento com responsavel e exportacao CSV e JSON | Unidimensional | Organiza a correcao conforme o tamanho da equipe. |
| Faixa de dezembro dia a dia com semana mista contornada | Atrativa | Ver o mes inteiro colorido por regime surpreende quem via tabela. |
| Parametros com fonte, data, validade e aviso de vencimento | Atrativa | Confianca de conferir a regra sem sair da tela. |
| Animacao da faixa de dezembro sem informacao nova | Indiferente | Nao muda o fechamento; so com justificativa de leitura registrada. |
| Sugestao automatica de escala para eliminar hora extra | Reversa | DP rejeita ferramenta de conferencia decidindo escala; fora sem justificativa e sem conhecimento da operacao. |

## CD3: custo de atraso dividido pela duracao (ESP-01, 2026-12-24)

Custo de atraso por semana em ordem de grandeza declarada como estimativa de trabalho (pontos relativos de dor, retrabalho ou risco por semana de espera; nao e receita medida nem promessa). Duracao e o tempo ate resultado utilizavel, em semanas. Razao e custo dividido pela duracao. Fila ordenada da maior razao para a menor:

| Ordem | Item candidato | Custo de atraso por semana (estimativa) | Duracao ate resultado utilizavel (semanas) | Razao CD3 |
|---|---|---|---|---|
| 1 | Revisar parametros e fonte da EC 141/2026 a cada nova orientacao do MTE | 90 | 1 | 90,0 |
| 2 | Aviso de parametro vencido com workflow de frescor reprovando | 60 | 1 | 60,0 |
| 3 | Conferencia de janeiro de 2027 ja integral no regime novo | 50 | 2 | 25,0 |
| 4 | Relatorio imprimivel por funcionario para arquivo do DP | 30 | 2 | 15,0 |
| 5 | Importacao de mais layouts de ponto com mapeamento assistido | 40 | 3 | 13,3 |

## Pre-mortem (ESP-01, 2026-12-24)

Premissa: daqui a um ano este produto fracassou de forma espetacular e virou exemplo do que nao fazer. Causas plausiveis e especificas, cada uma convertida em mitigacao, sinal precoce ou decisao com dono:

1. Causa: Regra da transicao e reinterpretada e a separacao dia a dia nasce errada. Resposta: Mitigacao: parametros com fonte, data e validade e regra declarada na tela; sinal precoce: orientacao nova do MTE; dono: mantenedor.
2. Causa: Ponto importado com dia repetido ou salario divergente distorce a hora extra. Resposta: Mitigacao: importacao defensiva com tetos que nomeia o erro; dono: mantenedor.
3. Causa: Pontas do mes fora da cobranca de repouso sao lidas como repouso garantido. Resposta: Decisao: regra declarada de que pontas nao entram porque o repouso pode cair fora de dezembro; dono: mantenedor.
4. Causa: Usuario trata a conferencia educativa como fechamento oficial. Resposta: Mitigacao: ressalva de que nao substitui DP, contador nem sistema de folha; dono: mantenedor.
5. Causa: Adicional de hora extra editado errado gera diferenca falsa em reais. Resposta: Sinal precoce: adicional fora do padrao declarado; mitigacao: valor editavel visivel no relatorio; dono: mantenedor.
