import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Regressão de personalidade (AUD-01): quadro de escala do departamento
// pessoal, fundo #edf1ec, quadro #17452f, marcador #c75109, regime
// antigo em aço #2f5d8a e regime novo #1e7a4f na faixa de dezembro;
// nunca Armadaine, nunca a identidade do modelo.
const css = readFileSync('src/index.css', 'utf8');

describe('personalidade: quadro de escala de dezembro', () => {
  it('tokens quadro, marcador, fundo e faixa de dias presentes', () => {
    expect(css).toContain('--fundo: #edf1ec');
    expect(css).toContain('--quadro: #17452f');
    expect(css).toContain('--marcador: #c75109');
    expect(css).toContain('#2f5d8a');
    expect(css).toContain('.faixa-mes');
    expect(css).toContain('button.dia.semana-mista');
  });
  it('sem paleta Armadaine nem resíduo do modelo', () => {
    const baixo = css.toLowerCase();
    expect(baixo).not.toContain('#0a1628');
    expect(baixo).not.toContain('#00d4b8');
    expect(baixo).not.toContain('#ffb020');
    expect(baixo).not.toContain('#6d1f2c');
    expect(baixo).not.toContain('#f6ecec');
    expect(baixo).not.toContain('#2456a6');
  });
});
