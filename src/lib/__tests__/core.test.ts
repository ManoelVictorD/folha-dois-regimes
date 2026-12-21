import { describe, expect, it } from 'vitest';
import {
  DIAS_MES, DIA_VIRADA, SEMANAS_CHEIAS, calcular, calcularFuncionario, cenarios,
  checklistPadrao, diaSemana, diasParaVirada, estadoExemplo, estadoVazio,
  exportarCsv, formatarBp, formatarMin, formatarReais, importarCsv,
  divisorDoRegime, jornadaDiaMin, parametrosPadrao, parametrosVencidos, parseReais,
  regimeDoDia, relatorioTexto, repousosExigidos, rotuloDia, rotuloSituacao,
} from '../core';
import { estadoSchema, importarJSON } from '../validate';

describe('regimes de dezembro/2026', () => {
  it('corte em 16/12: antes regime antigo, depois regime novo', () => {
    const p = parametrosPadrao();
    expect(regimeDoDia(15, p)).toBe('A');
    expect(regimeDoDia(16, p)).toBe('B');
    expect(jornadaDiaMin('A', p)).toBe(528);
    expect(jornadaDiaMin('B', p)).toBe(504);
    expect(DIA_VIRADA).toBe('2026-12-16');
    expect(diasParaVirada('2026-12-16')).toBe(0);
    expect(diasParaVirada('2026-12-21')).toBe(-5);
  });
  it('calendário: 1/12 terça, 25/12 sexta, semana mista de 14 a 20', () => {
    expect(diaSemana(1)).toBe(2);
    expect(diaSemana(25)).toBe(5);
    expect(rotuloDia(16)).toBe('16/12 (quarta)');
    expect(SEMANAS_CHEIAS.map((s) => s.tipo)).toEqual(['A', 'mista', 'B']);
    const p = parametrosPadrao();
    expect(SEMANAS_CHEIAS.map((s) => repousosExigidos(s, p))).toEqual([1, 2, 2]);
  });
  it('exemplo fictício: Ana extra no regime novo, Bruno repouso, Carla em dia', () => {
    const r = calcular(estadoExemplo());
    const [ana, bruno, carla] = r.funcionarios;
    expect(ana.extrasMinA).toBe(0);
    expect(ana.extrasMinB).toBe(264);
    expect(ana.valorExtrasBCentavos).toBe(13_200);
    expect(ana.diferencaDivisorCentavos).toBe(600);
    expect(ana.situacao).toBe('hora-extra');
    expect(bruno.totalRepousoFaltante).toBe(1);
    expect(bruno.repousosFaltantes[0].semana).toContain('mista');
    expect(bruno.extrasMinB).toBe(504);
    expect(bruno.situacao).toBe('extra-e-repouso');
    expect(carla.situacao).toBe('ok');
    expect(r.funcionariosComPendencia).toBe(2);
    expect(r.totalExtrasCentavos).toBe(31_800);
    expect(r.totalDiferencaDivisorCentavos).toBe(1_445);
    expect(r.totalRepousoFaltante).toBe(1);
  });
  it('estado vazio: sem ponto, sem pendência inventada', () => {
    const r = calcular(estadoVazio());
    expect(r.funcionarios[0].situacao).toBe('sem-ponto');
    expect(r.totalExtrasCentavos).toBe(0);
    expect(r.funcionariosComPendencia).toBe(0);
  });
});

describe('hora extra e repouso com regra declarada', () => {
  it('tolerância diária absorve excesso pequeno e cobra o maior', () => {
    const estado = estadoExemplo();
    const carla = estado.funcionarios[2];
    carla.ponto[15] = { dia: 16, minutos: 514, tipo: 'trabalho' };
    expect(calcularFuncionario(carla, estado.parametros).extrasMinB).toBe(0);
    carla.ponto[15] = { dia: 16, minutos: 564, tipo: 'trabalho' };
    const r = calcularFuncionario(carla, estado.parametros);
    expect(r.extrasMinB).toBe(60);
    expect(r.diasComExtra).toEqual([16]);
  });
  it('repouso trabalhado conta integral como extra no regime do dia', () => {
    const estado = estadoExemplo();
    const carla = estado.funcionarios[2];
    carla.ponto[18] = { dia: 19, minutos: 504, tipo: 'trabalho' };
    const r = calcularFuncionario(carla, estado.parametros);
    expect(r.totalRepousoFaltante).toBe(1);
    expect(r.extrasMinB).toBe(504);
  });
  it('cenário antigo paga menos que o correto pela diferença do divisor', () => {
    const estado = estadoExemplo();
    const [correto, antigo] = cenarios(estado);
    expect(correto.valorExtrasCentavos - antigo.valorExtrasCentavos)
      .toBe(calcular(estado).totalDiferencaDivisorCentavos);
  });
  it('parâmetros vencidos e checklist padrão', () => {
    const p = parametrosPadrao();
    expect(parametrosVencidos(p, '2027-02-01')).toBe(true);
    expect(parametrosVencidos(p, '2026-12-21')).toBe(false);
    expect(checklistPadrao()).toHaveLength(8);
    expect(rotuloSituacao('ok')).toBe('sem pendência');
  });
});

describe('CSV de ponto defensivo', () => {
  it('importa, agrupa por funcionário e completa dias sem registro', () => {
    const csv = 'funcionario;salario;dia;minutos;tipo\n'
      + 'Ana;4200,00;16;528;trabalho\nAna;4200,00;17;504;trabalho\n'
      + 'Bruno;3100,00;16;504;trabalho';
    const { funcionarios, erros } = importarCsv(csv);
    expect(erros).toEqual([]);
    expect(funcionarios).toHaveLength(2);
    expect(funcionarios[0].ponto).toHaveLength(DIAS_MES);
    expect(funcionarios[0].ponto[0].tipo).toBe('sem-registro');
  });
  it('rejeita dia fora do mês, minutos absurdos, repetido e salário divergente', () => {
    const csv = 'Ana;4200,00;32;528;trabalho\nAna;4200,00;16;2000;trabalho\n'
      + 'Ana;4200,00;16;528;trabalho\nAna;4200,00;16;528;trabalho\n'
      + 'Ana;9999,00;17;528;trabalho\nAna;4200,00;18;528;ferias\nlinha;curta';
    const { funcionarios, erros } = importarCsv(csv);
    expect(funcionarios).toHaveLength(1);
    expect(erros.length).toBeGreaterThanOrEqual(5);
  });
  it('texto vazio e CSV gigante não quebram', () => {
    expect(importarCsv('').funcionarios).toEqual([]);
    expect(importarCsv('x'.repeat(600_000)).erros[0]).toContain('limite');
  });
  it('exporta resumo com situação e diferença do divisor', () => {
    const csv = exportarCsv(estadoExemplo());
    expect(csv).toContain('funcionario;salario;extras_min_ate_15');
    expect(csv).toContain('Ana (exemplo);4200,00;0;264');
    expect(csv).toContain('extra-e-repouso');
  });
});

describe('dinheiro, tempo e relatório', () => {
  it('parse e formatação em pt-BR', () => {
    expect(parseReais('4.200,00')).toBe(420_000);
    expect(parseReais('R$ 10,5')).toBe(1_050);
    expect(parseReais('abc')).toBeNull();
    expect(formatarReais(420_000)).toBe('R$ 4.200,00');
    expect(formatarReais(-150)).toBe('−R$ 1,50');
    expect(formatarMin(528)).toBe('8h48');
    expect(formatarMin(504)).toBe('8h24');
    expect(formatarBp(5_000)).toBe('50,00%');
  });
  it('relatório nomeia regimes, diferença e pendências sem travessão', () => {
    const estado = estadoExemplo();
    const texto = relatorioTexto(estado, calcular(estado));
    expect(texto).toContain('divisor 220');
    expect(texto).toContain('divisor 210');
    expect(texto).toContain('semana mista');
    expect(texto).not.toContain('—');
  });
  it('divisor por regime e limites de linhas e funcionários do CSV', () => {
    const p = parametrosPadrao();
    expect(divisorDoRegime('A', p)).toBe(220);
    expect(divisorDoRegime('B', p)).toBe(210);
    const muitas = Array.from({ length: 2100 },
      () => 'Ana;4200,00;16;528;trabalho').join('\n');
    expect(importarCsv(muitas).erros.join(' ')).toContain('Limite de linhas');
    const equipe = Array.from({ length: 55 },
      (_, i) => `Pessoa ${i};1000,00;16;504;trabalho`).join('\n');
    const r = importarCsv(equipe);
    expect(r.funcionarios).toHaveLength(50);
    expect(r.erros.join(' ')).toContain('limite de 50');
  });
  it('JSON do estado valida e lixo é recusado', () => {
    const estado = estadoExemplo();
    expect(estadoSchema.safeParse(estado).success).toBe(true);
    expect(importarJSON(JSON.stringify(estado))?.empresa).toContain('exemplo');
    expect(importarJSON('{quebrado')).toBeNull();
    expect(importarJSON('{"versao":2}')).toBeNull();
  });
});
