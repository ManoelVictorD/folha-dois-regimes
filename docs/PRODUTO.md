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

## Árvore de oportunidade e solução (OST) e North Star (ESP-01, 2026-12-24)

North Star (definição registrada, sem telemetria afirmada; nenhuma coleta nova é prometida nem medida aqui): fechamentos de dezembro de 2026 conferidos com os dois regimes separados dia a dia e nenhuma hora extra ou repouso faltante sem funcionário e semana nomeados.

Oportunidades (dor real, antes de solução):
1. O sistema de folha parametrizado para 44 horas fecha dezembro inteiro com divisor 220, e a hora extra após 16/12 sai menor que a devida com divisor 210.
2. Quem mantém a jornada antiga depois de 16/12 gera hora extra invisível para a equipe inteira.
3. Quem trabalha sábado perde o segundo repouso semanal do regime novo sem ninguém nomear a semana.
4. A semana mista de 14 a 20/12 mistura os dois regimes e a planilha trata o mês como regra única.

Soluções comparadas para essas oportunidades:
- Desktop local que importa ponto e salário, separa regimes dia a dia na faixa de dezembro, nomeia hora extra e repouso faltante por funcionário e semana e compara o cenário do divisor antigo: adotada. Motivo: mostra a diferença em reais antes do fechamento, sem dado sair da máquina.
- Correção automática da parametrização no sistema de folha do cliente: descartada. Motivo: cada sistema é um mundo e mexer na folha alheia é responsabilidade do DP; conferência não parametriza.
- Tabela estática explicando os dois regimes: descartada. Motivo: explicação sem o ponto da equipe não nomeia quem perdeu repouso nem quanto de hora extra nasceu.
- Conferência de outros meses de transição futura: adiada. Motivo: a dor datada e dezembro de 2026; generalizar só com nova transição real e regra declarada.

Teste de suposição: Hipótese: se pelo menos 8 em cada 10 usuários de teste apontarem, no exemplo, um funcionário com repouso faltante e a semana correspondente, a faixa dia a dia está legível; abaixo disso, reforçar nomeação antes de nova função. Limiar é hipótese, sem amostra medida.

## Kano (ESP-01, 2026-12-24)

Classificação como hipótese de produto, sem amostra de usuários e sem nenhum coeficiente inventado (nada de satisfação ou insatisfação numérica sem pesquisa). Regras: funcionalidade Obrigatória incompleta reprova o lançamento; item Indiferente ou Reversa só entra com justificativa registrada na tabela, nunca por inércia.

| Funcionalidade real ou candidata | Classe Kano | Justificativa |
|---|---|---|
| Regimes separados dia a dia: 44 horas e divisor 220 até 15/12, 42 horas e divisor 210 desde 16/12 | Obrigatória | Misturar os regimes é o erro que o produto existe para revelar. |
| Hora extra separada por regime, com divisor do próprio regime | Obrigatória | Divisor único subpaga a segunda metade do mês. |
| Repouso faltante nomeado por funcionário e semana, com semana mista declarada | Obrigatória | Passivo sem nome não se corrige na escala. |
| Dado de ponto e salário só no aparelho, sem transmissão | Obrigatória | Folha de equipe inteira não vai para servidor alheio. |
| Cenário do divisor 220 o mês inteiro contra o correto, diferença em reais | Unidimensional | Quanto mais visível a diferença, mais rápida a correção. |
| Checklist do fechamento com responsável e exportação CSV e JSON | Unidimensional | Organiza a correção conforme o tamanho da equipe. |
| Faixa de dezembro dia a dia com semana mista contornada | Atrativa | Ver o mês inteiro colorido por regime surpreende quem via tabela. |
| Parâmetros com fonte, data, validade e aviso de vencimento | Atrativa | Confiança de conferir a regra sem sair da tela. |
| Animação da faixa de dezembro sem informação nova | Indiferente | Não muda o fechamento; só com justificativa de leitura registrada. |
| Sugestão automática de escala para eliminar hora extra | Reversa | DP rejeita ferramenta de conferência decidindo escala; fora sem justificativa e sem conhecimento da operação. |

## CD3: custo de atraso dividido pela duração (ESP-01, 2026-12-24)

Custo de atraso por semana em ordem de grandeza declarada como estimativa de trabalho (pontos relativos de dor, retrabalho ou risco por semana de espera; não é receita medida nem promessa). Duração é o tempo até resultado utilizável, em semanas. Razão é custo dividido pela duração. Fila ordenada da maior razão para a menor:

| Ordem | Item candidato | Custo de atraso por semana (estimativa) | Duração até resultado utilizável (semanas) | Razão CD3 |
|---|---|---|---|---|
| 1 | Revisar parâmetros e fonte da EC 141/2026 a cada nova orientação do MTE | 90 | 1 | 90,0 |
| 2 | Aviso de parâmetro vencido com workflow de frescor reprovando | 60 | 1 | 60,0 |
| 3 | Conferência de janeiro de 2027 já integral no regime novo | 50 | 2 | 25,0 |
| 4 | Relatório imprimível por funcionário para arquivo do DP | 30 | 2 | 15,0 |
| 5 | Importação de mais layouts de ponto com mapeamento assistido | 40 | 3 | 13,3 |

## Pré-mortem (ESP-01, 2026-12-24)

Premissa: daqui a um ano este produto fracassou de forma espetacular e virou exemplo do que não fazer. Causas plausíveis e específicas, cada uma convertida em mitigação, sinal precoce ou decisão com dono:

1. Causa: Regra da transição é reinterpretada e a separação dia a dia nasce errada. Resposta: Mitigação: parâmetros com fonte, data e validade e regra declarada na tela; sinal precoce: orientação nova do MTE; dono: mantenedor.
2. Causa: Ponto importado com dia repetido ou salário divergente distorce a hora extra. Resposta: Mitigação: importação defensiva com tetos que nomeia o erro; dono: mantenedor.
3. Causa: Pontas do mês fora da cobrança de repouso são lidas como repouso garantido. Resposta: Decisão: regra declarada de que pontas não entram porque o repouso pode cair fora de dezembro; dono: mantenedor.
4. Causa: Usuário trata a conferência educativa como fechamento oficial. Resposta: Mitigação: ressalva de que não substitui DP, contador nem sistema de folha; dono: mantenedor.
5. Causa: Adicional de hora extra editado errado gera diferença falsa em reais. Resposta: Sinal precoce: adicional fora do padrão declarado; mitigação: valor editável visível no relatório; dono: mantenedor.
