// ipc-real-check.mjs: IPC real do Electron e soak do desktop
// (ESP-14, 22/12/2026). Lanca o app construído (dist + dist-electron)
// com playwright-core, usa a API do preload como o renderer usa:
// infoApp, salvarEstado e carregarEstado em ida e volta, recusa de
// estado hostil sem corromper o salvo e 200 ciclos salvar/carregar
// (soak acelerado do desktop) com teto de tempo e de heap do main.
// Uso: xvfb-run -a node scripts/ipc-real-check.mjs
import { _electron } from "playwright-core";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const electronPath = require("electron");
const userData = mkdtempSync(join(tmpdir(), "folha-ipc-"));

function estadoValido(empresa) {
  return {
    versao: 1,
    empresa,
    funcionarios: [{
      id: "func-1",
      nome: "Ana (exemplo)",
      salarioCentavos: 420000,
      ponto: Array.from({ length: 31 }, (_, i) => ({
        dia: i + 1, minutos: 528, tipo: "trabalho",
      })),
    }],
    parametros: {
      diaCorte: 16, jornadaSemanalAMin: 2640, jornadaSemanalBMin: 2520,
      divisorA: 220, divisorB: 210, repousosA: 1, repousosB: 2,
      repousosMista: 2, diasEscala: 5, adicionalExtraBp: 5000,
      toleranciaMin: 10, fonte: "teste ipc", atualizadoEm: "2026-12-22",
      validade: "2027-01-31",
    },
    checklist: [],
  };
}

function assert(condicao, mensagem) {
  if (!condicao) throw new Error(`FALHOU: ${mensagem}`);
}

const app = await _electron.launch({
  executablePath: electronPath,
  args: [".", "--no-sandbox", `--user-data-dir=${userData}`],
  timeout: 60000,
});
try {
  const janela = await app.firstWindow({ timeout: 60000 });
  await janela.waitForLoadState("domcontentloaded");
  const texto = await janela.evaluate(() => document.body.innerText.slice(0, 500));
  assert(texto.length > 0, "janela do desktop sem conteudo");
  // O renderer salva o estado inicial com debounce de 400 ms apos
  // carregar; esperar assentar para o autosave nao sobrescrever o
  // estado deste teste no meio da ida e volta do IPC.
  await janela.waitForTimeout(2000);

  const resultado = await janela.evaluate(async (estado) => {
    const api = window.folhaDoisRegimes;
    if (!api) return { erro: "preload sem api folhaDoisRegimes" };
    const info = await api.infoApp();
    const salvou = await api.salvarEstado(estado);
    const carregado = await api.carregarEstado();
    const hostil = await api.salvarEstado({ versao: 99, empresa: "ataque" });
    const depoisDoAtaque = await api.carregarEstado();
    return { info, salvou, carregado, hostil, depoisDoAtaque };
  }, estadoValido("Empresa IPC"));
  assert(!resultado.erro, resultado.erro ?? "erro ipc");
  assert(resultado.info.platform.length > 0, "infoApp sem plataforma");
  assert(resultado.salvou === true, "salvarEstado valido recusado");
  assert(resultado.carregado?.empresa === "Empresa IPC", `carregarEstado nao devolveu o salvo: ${JSON.stringify(resultado).slice(0, 400)}`);
  assert(resultado.hostil === false, "estado hostil foi aceito pelo main");
  assert(resultado.depoisDoAtaque?.empresa === "Empresa IPC", "ataque corrompeu o estado salvo");

  const heapAntes = await app.evaluate(() => process.memoryUsage().heapUsed);
  const inicio = Date.now();
  for (let i = 0; i < 200; i += 1) {
    const ok = await janela.evaluate(async (estado) => {
      const api = window.folhaDoisRegimes;
      const salvou = await api.salvarEstado(estado);
      const carregado = await api.carregarEstado();
      return salvou === true && carregado?.empresa === estado.empresa;
    }, estadoValido(`Empresa soak ${i}`));
    assert(ok, `ciclo soak ${i} falhou`);
  }
  const duracaoMs = Date.now() - inicio;
  const heapDepois = await app.evaluate(() => process.memoryUsage().heapUsed);
  assert(duracaoMs < 120000, `soak lento demais: ${duracaoMs}ms`);
  assert(heapDepois - heapAntes < 128 * 1024 * 1024,
    `heap do main cresceu ${heapDepois - heapAntes} bytes no soak`);
  console.log(`OK: IPC real (info, salvar, carregar, recusa hostil) e soak desktop 200 ciclos em ${duracaoMs}ms, heap +${heapDepois - heapAntes} bytes.`);
} finally {
  await app.close();
}
