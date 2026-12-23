# Matriz de testes (A65): Folha Dois Regimes

Camadas com ferramenta real e comando, N/A por superfície inexistente
(nunca por improbabilidade) ou GAP nomeado com dono e prazo.
Superfície: desktop local e offline (Electron e React) com demo web
estática do mesmo código; sem servidor, conta, API ou rede.
Nascimento em 21/12/2026 com piso dos 694, design e QA visual e gate
AUD-01 a AUD-09 (`docs/AUDITORIA-NASCIMENTO.md`).

| # | Camada | Teste, evidência, N/A ou GAP |
|---|---|---|
| 1 | Unidade | Regimes e corte ao minuto e ao centavo, hora extra, repouso, cenários, CSV e JSON, frescor, virada: `src/lib/__tests__/core.test.ts` (`npm test`) |
| 2 | Componente | Exemplo, faixa de dezembro, importar e exportar CSV e JSON, erro sem quebrar, vazio, relatório, checklist, campos inválidos revertem: `src/components/__tests__/App.test.tsx` |
| 3 | Integração | Núcleo, Zod e importação juntos; IPC real do Electron automatizado no job `ipc-real` do CI (`scripts/ipc-real-check.mjs`: infoApp, salvar e carregar em ida e volta pela API do preload, estado hostil recusado pelo main sem corromper o salvo) (ESP-14, 22/12/2026) |
| 4 | Contrato/API | N/A: sem API nem servidor; contrato interno é o schema Zod testado com entradas hostis |
| 5 | Sistema | Build web e Electron, pacote AppImage e deb com fumaça no CI, demo com uptime e conteúdo |
| 6 | E2E/UI | Chromium headless: exemplo, importar CSV, prova documental, relatório, 0 console, 0 rede externa: `scripts/console-check.mjs` |
| 7 | Acessibilidade | axe-core em `scripts/elevacao-ui.mjs` nos 3 viewports e demo tablet e celular, falha em critical e serious |
| 8 | Visual/regressão | Screenshot contra baselines versionadas 1440x900, 1024x768 e 900x620, diff máximo de 2%, fonte determinística, baselines olhadas |
| 9 | Performance | Budget em `scripts/elevacao-ui.mjs`: medido 331.043 bytes, teto ratchet 355.000 bytes, load até 8.000 ms |
| 10 | Carga | N/A: sem servidor próprio; demo estática e cálculo local de usuário único |
| 11 | Estresse | CSV até 500 linhas com erro por linha, JSON até 5 MB, tetos de centavos, bp e quantidade |
| 12 | Soak | Soak acelerado executando no CI: 200 ciclos salvar e carregar pelo IPC real do desktop com teto de tempo e de heap do main (`scripts/ipc-real-check.mjs`, job `ipc-real`) e 3000 cálculos do núcleo sem degradar (`src/lib/__tests__/gap-esp14.test.ts`) (ESP-14, 22/12/2026) |
| 13 | Spike | N/A: sem servidor para pico; hospedagem estática absorve a demo |
| 14 | Segurança SAST | CodeQL security-extended, Semgrep e Trivy bloqueantes, ESLint e tsc estrito |
| 15 | Segurança DAST | ZAP baseline contra a demo publicada, gate em HIGH |
| 16 | Segurança IAST | N/A: sem servidor ou runtime instrumentável; app local sem rede |
| 17 | SCA | npm audit, Socket, Dependabot com cooldown 7d e 30d major, SBOM CycloneDX, lockfile |
| 18 | Secret scan | Gitleaks histórico completo, TruffleHog verificado, secret scanning e push protection |
| 19 | Fuzz | fast-check: itens extremos, CSV e parse arbitrários nunca lançam: `src/lib/__tests__/fuzz.test.ts` |
| 20 | Pentest | Pentest dedicado interno: DAST ZAP baseline contra a demo publicada com gate em HIGH (`zap.yml`), roteiro adversário em `docs/TESTE-ADVERSARIO.md` e sondas de IPC hostil no job `ipc-real`; sem pentest externo alegado, reavaliar a cada mudança de superfície (ESP-14, 22/12/2026) |
| 21 | Mutação | Stryker em core, validate e App, workflow semanal e manual; break 60 no config; corrida parcial medida no nascimento: 26/470 mutantes no trecho inicial, 24 mortos e 2 sobreviventes (92,3% no trecho), corrida completa no workflow semanal |
| 22 | Property/metamórfico | Tolerância maior nunca cria hora extra nova; totais inteiros e coerentes; CSV com tetos |
| 23 | Snapshot | Baselines visuais versionadas e snapshot local sincronizado com o HEAD remoto |
| 24 | Compatibilidade | Matriz Windows, macOS e Linux executando no CI: job `electron-dist` com build, empacotamento e fumaça do app nos 3 sistemas (NSIS e portable, dmg e zip ad-hoc, AppImage e deb), Node 24.24.0 ou maior (ESP-14, 22/12/2026) |
| 25 | Dispositivo | Dispositivos reais de CI nos 3 sistemas (job electron-dist: ubuntu, windows e macos com build, empacotamento e fumaça do app) e perfis de aparelho conferidos por teste novo em tests/esp14-dispositivo.test.ts: viewport, breakpoints, janela mínima do Electron (900x620) e alvo de toque; demo tablet e celular no gate visual (ESP-14, 23/12/2026) |
| 26 | Responsivo | Breakpoints e overflow horizontal zero nos viewports do gate, demo tablet e celular |
| 27 | Offline/PWA | Desktop offline por desenho; demo não é PWA instalável, N/A cache e sincronização |
| 28 | Migração/dados | Migração entre versões testada no CI (`src/lib/__tests__/gap-esp14.test.ts`): versão antiga, futura ou ausente recusada sem corromper o atual, campo novo desconhecido não quebra a versão 1, rollback pelo backup legível; ilegível em quarentena datada (ESP-14, 22/12/2026) |
| 29 | Cobertura | Vitest v8 com threshold ratchet medido 93,43/80,41/93,65/95,29 (statements/branches/functions/lines), thresholds 92/79/92/94: `npm run test:coverage` reprova abaixo |
| 30 | Console silencioso | `scripts/console-check.mjs`: 0 mensagens e 0 rede externa (A39) |
| 31 | Frescor de dados | Fonte, data e validade, banner de vencimento e workflow `frescor-dados.yml` |
| 32 | innerHTML | Zero em `src/`; guarda de teste reprova HTML interno e document.write |
| 33 | Monolito de UI | App.tsx até 500 linhas; guarda reprova UI acima de 800 |
| 34 | Design/personalidade | Tokens de quadro de escala, faixa de dezembro e semana mista; teste reprova paleta Armadaine e modelo |
| 35 | Estados de UI | Carregando (skeleton com `role=status` e `aria-busy`, testado com IPC pendente em `src/components/__tests__/App.test.tsx`), vazio, erro com recuperação, sucesso, desabilitado sem entrada, vencido, foco, reduced-motion e impressão |
| 36 | Golden/diferencial | Hora extra conferida contra cálculo manual: salário de R$ 4.200,00, 264 minutos extras no divisor 210 com adicional de 50% dão R$ 132,00 |
| 37 | Concorrência/race | Escrita atômica exclusiva com fsync e rename; leitura por descritor único (`openSync` + `fstatSync` + `readFileSync(fd)`) em Electron e nos scripts, sem `statSync`/`existsSync` pelo caminho; regressão funcional e guarda em `src/lib/__tests__/elevacao-guard.test.ts` (padrão herdado com regressão desde o nascimento) |
| 38 | Proveniência | Actions por SHA com `actions.lock`, SBOM, Scorecard, zizmor, dependency-review |
| 39 | Rollback | Drill de restore executando no CI (`src/lib/__tests__/gap-esp14.test.ts`): exporta, corrompe a cópia, restaura do backup e o cálculo volta idêntico; quarentena do estado e artefato de release (ESP-14, 22/12/2026) |
| 40 | Docs executáveis | Comandos do README são os scripts reais do package.json |

GAPs abertos nesta data: nenhum (resolução ESP-14 2026-12-23; ver seção abaixo).

Correção de 20/12/2026 (auditoria recorrente do lote): alerta CodeQL
`js/file-system-race` #6 fechado pelo padrão de descritor único nos
scripts, estado carregando provado por teste de componente com IPC
pendente e esta matriz referenciada no README e no THREAT-MODEL.

Fechamento ESP-14 de 22/12/2026 (frente B2): linhas 3, 12, 28 e 39
fechadas com teste novo executando no CI; linhas 20 e 24 fechadas com
evidência real já executando citada na linha.

## Resolução ESP-14, 2026-12-23 (frente B)

Linhas GAP fechadas nesta passada: 1 (linha 25, dispositivo, com
teste novo executando no CI em tests/esp14-dispositivo.test.ts e a
matriz de dispositivos reais do job electron-dist citada na linha).
Nenhuma linha virou evidência sem teste executando ou artefato/job
citado. Nesta passada entraram ainda o bloco de cores forçadas e o
gate executável tests/esp16-esp20.test.ts.
