// Fechamento ESP-14 de 22/12/2026 (frente B2): soak acelerado do
// nucleo, migracao entre versoes do schema e drill de restore,
// executando na suite do CI (npm test). O soak do desktop com IPC
// real roda em scripts/ipc-real-check.mjs no job ipc-real do CI.
import { describe, expect, it } from "vitest";
import { calcular, estadoExemplo } from "../core";
import { importarJSON } from "../validate";

describe("soak acelerado do nucleo", () => {
  it("3000 calculos variados sem degradar nem vazar memoria", () => {
    const inicio = Date.now();
    const heapAntes = process.memoryUsage().heapUsed;
    let ultimo = 0;
    for (let i = 0; i < 3000; i += 1) {
      const estado = estadoExemplo();
      estado.funcionarios[0].salarioCentavos = 300_000 + (i % 500) * 100;
      const resultado = calcular(estado);
      ultimo = resultado.totalExtrasCentavos;
      expect(Number.isInteger(ultimo)).toBe(true);
      expect(ultimo).toBeGreaterThanOrEqual(0);
    }
    const duracaoMs = Date.now() - inicio;
    const crescimentoHeap = process.memoryUsage().heapUsed - heapAntes;
    expect(duracaoMs).toBeLessThan(30_000);
    expect(crescimentoHeap).toBeLessThan(128 * 1024 * 1024);
    // Determinismo apos o soak: mesmo estado, mesmo resultado.
    const a = calcular(estadoExemplo());
    const b = calcular(estadoExemplo());
    expect(a).toEqual(b);
  });
});

describe("migracao entre versoes do schema com rollback", () => {
  it("versao antiga, futura ou ausente e recusada sem corromper o atual", () => {
    const atual = estadoExemplo();
    const backup = JSON.stringify(atual);
    for (const versao of [0, 2, 99, "1", null]) {
      const migrado = importarJSON(JSON.stringify({ ...atual, versao }));
      expect(migrado).toBeNull();
    }
    const semVersao: Record<string, unknown> = { ...atual };
    delete semVersao.versao;
    expect(importarJSON(JSON.stringify(semVersao))).toBeNull();
    // Rollback: o backup da versao 1 continua legivel e identico.
    expect(importarJSON(backup)).toEqual(atual);
  });

  it("campo novo desconhecido nao quebra a leitura da versao 1", () => {
    const atual = estadoExemplo();
    const comCampoNovo = importarJSON(
      JSON.stringify({ ...atual, campoDoFuturo: { qualquer: true } }),
    );
    expect(comCampoNovo).not.toBeNull();
    expect(comCampoNovo?.empresa).toBe(atual.empresa);
  });
});

describe("drill de restore datado", () => {
  it("exporta, corrompe a copia e restaura do backup com mesmo calculo", () => {
    const original = estadoExemplo();
    const backup = JSON.stringify(original);
    const corrompido = backup.slice(0, Math.floor(backup.length / 2));
    expect(importarJSON(corrompido)).toBeNull();
    const restaurado = importarJSON(backup);
    expect(restaurado).toEqual(original);
    expect(calcular(restaurado as typeof original)).toEqual(calcular(original));
  });
});
