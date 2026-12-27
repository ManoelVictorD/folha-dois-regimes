import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { divisorDoRegime, jornadaDiaMin, parametrosPadrao, regimeDoDia } from '../core';
import { FreioAtualizacaoRegimes } from '../freioAtualizacaoRegimes';

// ESP-14 (A183, ISTQB 4.2.1): partição de equivalência sobre o dia de
// dezembro de 2026 diante do corte de regime. Modelo: seis particoes
// sem sobreposição sobre o dia, incluindo as inválidas fora do mes.
// Cobertura declarada: 6 de 6 particoes.
const p = parametrosPadrao();

describe('partição de equivalência: regime do dia', () => {
  it('antes do corte: regime A, divisor 220', () => {
    expect(regimeDoDia(10, p)).toBe('A');
    expect(divisorDoRegime('A', p)).toBe(220);
  });
  it('véspera do corte ainda e regime A', () => {
    expect(regimeDoDia(p.diaCorte - 1, p)).toBe('A');
  });
  it('dia do corte já e regime B, divisor 210', () => {
    expect(regimeDoDia(p.diaCorte, p)).toBe('B');
    expect(divisorDoRegime('B', p)).toBe(210);
  });
  it('depois do corte: regime B com jornada menor', () => {
    expect(regimeDoDia(31, p)).toBe('B');
    expect(jornadaDiaMin('B', p)).toBeLessThan(jornadaDiaMin('A', p));
  });
  it('inválida: dia zero cai no lado A sem quebrar', () => {
    expect(regimeDoDia(0, p)).toBe('A');
  });
  it('inválida: dia além do mes cai no lado B sem quebrar', () => {
    expect(regimeDoDia(45, p)).toBe('B');
  });
});

// ESP-10 (A183): freio adaptativo da checagem de atualização.
describe('freio da atualização dos dois regimes', () => {
  it('sob recusa total, a chamada seguinte nem sai da máquina', () => {
    const freio = new FreioAtualizacaoRegimes(0);
    for (let i = 0; i < 30; i += 1) freio.podeChamar(i * 1000, 0.999);
    expect(freio.probabilidadeRecusa(31000)).toBeGreaterThan(0.9);
    expect(freio.podeChamar(32000, 0)).toBe(false);
  });
});

// ESP-08 (A183): fuse RunAsNode desativado no empacotamento, para o
// binário entregue ignorar ELECTRON_RUN_AS_NODE. A prova no binário
// e scripts/verificar-fuses.mjs no CI; esta trava guarda a config.
describe('fuse RunAsNode desativado', () => {
  it('package.json declara runAsNode falso e o verificador espera 0', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf-8'));
    expect(pkg.build.electronFuses.runAsNode).toBe(false);
    const verificador = readFileSync('scripts/verificar-fuses.mjs', 'utf-8');
    expect(verificador).toContain("0: '0'");
    expect(verificador).toContain('runAsNode');
  });
});

describe('freio completo: aceitos, contadores e memória entre aberturas', () => {
  it('aceitando nunca recusa e os contadores contam os dois lados', () => {
    const freio = new FreioAtualizacaoRegimes(1000);
    for (let i = 0; i < 4; i += 1) {
      expect(freio.podeChamar(1000 + i, 0)).toBe(true);
      freio.registrarAceito(1000 + i);
    }
    expect(freio.probabilidadeRecusa(2000)).toBe(0);
    expect(freio.contadores()).toEqual({ inicioJanelaMs: 1000, tentados: 4, aceitos: 4 });
  });
  it('contadores salvos dentro da janela são restaurados', () => {
    const salvo = { inicioJanelaMs: 0, tentados: 20, aceitos: 0 };
    const freio = new FreioAtualizacaoRegimes(5000, salvo);
    expect(freio.podeChamar(6000, 0)).toBe(false);
    const vencido = new FreioAtualizacaoRegimes(28800000 + 1, salvo);
    expect(vencido.podeChamar(28800000 + 2, 0)).toBe(true);
    expect(vencido.contadores().tentados).toBe(1);
  });
});
