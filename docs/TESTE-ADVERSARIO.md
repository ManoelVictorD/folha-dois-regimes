# Teste adversário

Entradas hostis exercitadas: CSV com dia fora de dezembro, minutos
acima de 1440, dia repetido, salário divergente para o mesmo
funcionário, tipo desconhecido, formato errado, excesso de tamanho,
de linhas e de funcionários; JSON inválido, fora do schema, ponto
fora de ordem e acima do teto; valores acima dos limites de centavos
e bp; texto arbitrário no fuzz nunca lança nem gera total incoerente.
Renderer não confiável: main revalida com Zod.
