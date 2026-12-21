import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  DIAS_MES, calcular, estadoExemplo, exportarCsv, importarCsv, parseReais,
  type Funcionario, type TipoDia,
} from '../core';

const funcionarioArb = (indice: number) => fc.record({
  id: fc.constant(`func-${indice + 1}`),
  nome: fc.string({ minLength: 1, maxLength: 30 }).filter((s) => !s.includes(';')),
  salarioCentavos: fc.integer({ min: 0, max: 5_000_000 }),
  ponto: fc.tuple(...Array.from({ length: DIAS_MES }, (_, i) => fc.record({
    dia: fc.constant(i + 1),
    minutos: fc.integer({ min: 0, max: 900 }),
    tipo: fc.constantFrom<TipoDia>('trabalho', 'repouso', 'feriado', 'falta', 'sem-registro'),
  }))),
}) as fc.Arbitrary<Funcionario>;

describe('fuzz e propriedades', () => {
  it('totais são inteiros, não negativos e coerentes', () => {
    fc.assert(fc.property(
      fc.array(funcionarioArb(0), { minLength: 1, maxLength: 5 }),
      (funcionarios) => {
        const estado = { ...estadoExemplo(), funcionarios };
        const r = calcular(estado);
        expect(Number.isInteger(r.totalExtrasCentavos)).toBe(true);
        expect(r.totalExtrasCentavos).toBeGreaterThanOrEqual(0);
        expect(r.totalDiferencaDivisorCentavos).toBeGreaterThanOrEqual(0);
        expect(r.totalRepousoFaltante).toBeGreaterThanOrEqual(0);
        for (const f of r.funcionarios) {
          expect(f.extrasMinA + f.extrasMinB).toBeLessThanOrEqual(DIAS_MES * 900);
        }
      },
    ), { numRuns: 60 });
  });
  it('tolerância maior nunca cria hora extra nova (metamórfico)', () => {
    fc.assert(fc.property(
      fc.array(funcionarioArb(0), { minLength: 1, maxLength: 3 }),
      fc.integer({ min: 0, max: 120 }),
      (funcionarios, tolerancia) => {
        const base = estadoExemplo();
        const sem = calcular({ ...base, funcionarios,
          parametros: { ...base.parametros, toleranciaMin: 0 } });
        const com = calcular({ ...base, funcionarios,
          parametros: { ...base.parametros, toleranciaMin: tolerancia } });
        expect(com.extrasMinA + com.extrasMinB)
          .toBeLessThanOrEqual(sem.extrasMinA + sem.extrasMinB);
      },
    ), { numRuns: 60 });
  });
  it('CSV aleatório nunca lança e respeita tetos', () => {
    fc.assert(fc.property(fc.string({ maxLength: 5_000 }), (texto) => {
      const { funcionarios } = importarCsv(texto);
      expect(funcionarios.length).toBeLessThanOrEqual(50);
      for (const f of funcionarios) expect(f.ponto).toHaveLength(DIAS_MES);
    }), { numRuns: 60 });
  });
  it('parseReais nunca devolve negativo nem fracionário', () => {
    fc.assert(fc.property(fc.string({ maxLength: 40 }), (texto) => {
      const v = parseReais(texto);
      if (v !== null) {
        expect(Number.isInteger(v)).toBe(true);
        expect(v).toBeGreaterThanOrEqual(0);
      }
    }), { numRuns: 100 });
  });
  it('resumo CSV tem uma linha por funcionário', () => {
    const estado = estadoExemplo();
    expect(exportarCsv(estado).split('\n')).toHaveLength(4);
  });
});
