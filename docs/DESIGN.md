# Design: quadro de escala de dezembro

Identidade própria, nunca paleta Armadaine e nunca o modelo do
scaffold. A peça central é a faixa de dezembro: os 31 dias lado a
lado, regime antigo em aço, regime novo em verde, semana mista
contornada em laranja de marcador e dia escolhido levantado. Tokens
versionados em `src/index.css`:

| Token | Valor | Uso |
|---|---|---|
| `--fundo` | `#edf1ec` | papel quadriculado claro do quadro |
| `--quadro` | `#17452f` | verde do quadro de escala: cabeçalho, títulos, ação |
| `--marcador` | `#c75109` | laranja de marcador: dia escolhido, prazo, foco |
| regime antigo | `#2f5d8a` | aço dos dias até 15/12 |
| `--regime-b` | `#1e7a4f` | verde vivo dos dias desde 16/12 |
| `--alerta` | `#b3261e` | pendência grave e parâmetro vencido |

Referências criativas consideradas antes de codar (baseline A140 a
A147): Henry Desroches, Ines Cherif, Bruno Arizio, Luis Bizarro,
David Heckhoff, ITom, Naresh Khatri e Jay Perry para identidade e
hierarquia editorial; GSAP ScrollTrigger e Lenis avaliados e
rejeitados para este tipo de interface, porque o quadro de escala é
ferramenta de conferência em uma tela, sem rolagem narrativa, e
movimento gratuito atrapalharia a leitura dos números; Three.js e
OGL rejeitados pelo mesmo motivo, sem cena 3D que sirva à tarefa.
Adotado: faixa de dias como objeto assinatura interativo, grade
quadriculada discreta e selos de regime. Adaptado: hierarquia de
cartões de ferramenta profissional com veredito dominante. Anti
referências: identidade do modelo anterior, paleta Armadaine,
cartão genérico recolordido e qualquer padrão visual de IA. Stack:
React e Vite com Electron, a mesma engenharia provada do lote, porque
o núcleo puro compartilhado entre desktop e demo é o que garante a
mesma conta nos dois; HTML puro foi comparado e rejeitado por perder
tipagem, testes de componente e o cofre já provados. Fontes do
sistema, sem fonte externa, dentro do orçamento de performance.
Skills de design consideradas na mesma consulta (A140): oil-ui e
ui-craft adaptadas para densidade de ferramenta profissional sem
perder respiro; superdesign-skill e designtaste rejeitadas como
fonte de molde para este produto, porque a identidade nasce do
quadro de escala e não de padrão pronto; a skill interna de
auditoria de interface manda sobre as externas em caso de conflito.
Sem licença de uso de código de terceiros: referência visual apenas,
nenhum trecho copiado.

Hierarquia com respiro, contraste WCAG AA nos textos, estados
completos (carregando com skeleton, vazio, erro, sucesso, vencido,
hover, focus visível, disabled, reduced-motion e impressão), alvo de
toque de 44px nos dias e dados extremos sem quebrar o layout.
Responsivo desktop, tablet e celular com a faixa de dias em grade de
8 colunas no celular. QA visual nos três viewports do gate, mais
tablet e celular da demo, com screenshots olhados no nascimento.
