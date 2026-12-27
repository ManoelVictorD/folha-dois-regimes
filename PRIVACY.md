# Privacidade: Folha Dois Regimes

- **Telemetria de terceiros: nenhuma.** Sem analytics, pixel ou fonte
  externa rastreável na demonstração.
- **Dado local fica local.** O que a interface guarda no navegador
  (localStorage/IndexedDB, quando usa) serve só ao funcionamento no
  próprio dispositivo, com expiração e caminho de apagar/exportar na
  própria interface quando há dado do usuário.
- **Minimização:** só o campo necessário à tarefa; nada de CPF, senha
  ou dado sensível em log, URL ou armazenamento em claro.
- **Base legal e finalidade:** execução da tarefa pedida pelo usuário;
  nenhum compartilhamento com terceiros além do serviço que o próprio
  usuário configurar explicitamente.
- **Direitos:** apagar os dados locais do navegador encerra o
  tratamento local; dúvidas pelo canal do SECURITY.md.
- **Atualização do app desktop:** o aplicativo empacotado consulta as
  Releases do GitHub para verificar versão nova (electron-updater).
  A requisição leva o endereço IP e a versão do app ao GitHub, sem
  nenhum dado do estado local, que nunca sai da máquina. A demo web
  não faz essa consulta.

## Programa de governança em privacidade (LGPD, art. 50), 2026-12-27

Entram ponto dia a dia e salário de cada funcionário para separar a jornada de 44 horas com divisor 220 da de 42 horas com divisor 210 na semana mista; o cálculo e o relatório ficam no estado local. Boas práticas: só dezembro de 2026 é tratado, nome serve para apontar hora extra e repouso faltante, exportação é ação expressa e nenhum dado vai para nuvem ou para o sistema de ponto. Risco avaliado: salário e jornada revelam renda e rotina; salvaguardas são arquivo local com permissão restrita, cofre da demonstração e ausência de telemetria. Incidente: vazamento do arquivo de estado pede contenção da cópia, aviso ao responsável pela folha, avaliação do art. 48 e registro no `SECURITY.md`. Efetividade: testes de cofre, IPC e cálculo no CI, demo sem requisição externa e revisão programada desta seção.
