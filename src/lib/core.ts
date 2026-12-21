// Folha Dois Regimes: núcleo de cálculo puro (sem DOM, sem rede).
// Dezembro/2026 tem duas regras de jornada no mesmo mês: 44 horas
// semanais, divisor 220 e 1 repouso até 15/12; 42 horas, divisor 210
// e 2 repousos a partir de 16/12, com a semana de 14 a 20/12 mista
// (EC 141/2026, conforme MTE e guias de folha de dezembro/2026,
// registrados na análise de mercado de 19/12/2026).
// Dinheiro em centavos inteiros, tempo em minutos inteiros: nenhum
// float de dinheiro. Conferência educativa com regra declarada: não
// substitui o departamento pessoal, o contador nem o sistema de folha.

export const LIMITES = {
  empresa: 120, nome: 80, campo: 400, valorCentavos: 9_000_000_000_00,
  funcionarios: 50, checklist: 40, csvLinhas: 2_000, bp: 10_000,
  csvBytes: 500_000, minutosDia: 1_440,
} as const;

export const DIAS_MES = 31;
const DIA_CORTE_PADRAO = 16;

export type TipoDia = 'trabalho' | 'repouso' | 'feriado' | 'falta' | 'sem-registro';
export type Regime = 'A' | 'B';

interface DiaPonto { dia: number; minutos: number; tipo: TipoDia }
export interface Funcionario {
  id: string; nome: string; salarioCentavos: number; ponto: DiaPonto[];
}
export interface Parametros {
  diaCorte: number;
  jornadaSemanalAMin: number; jornadaSemanalBMin: number;
  divisorA: number; divisorB: number;
  repousosA: number; repousosB: number; repousosMista: number;
  diasEscala: number; adicionalExtraBp: number; toleranciaMin: number;
  fonte: string; atualizadoEm: string; validade: string;
}
export interface ItemChecklist {
  id: string; descricao: string; responsavel: string; feito: boolean;
}
export interface Estado {
  versao: 1; empresa: string; funcionarios: Funcionario[];
  parametros: Parametros; checklist: ItemChecklist[];
}

export function regimeDoDia(dia: number, p: Parametros): Regime {
  return dia < p.diaCorte ? 'A' : 'B';
}
export function jornadaDiaMin(regime: Regime, p: Parametros): number {
  const semanal = regime === 'A' ? p.jornadaSemanalAMin : p.jornadaSemanalBMin;
  return Math.round(semanal / Math.max(1, p.diasEscala));
}
export function divisorDoRegime(regime: Regime, p: Parametros): number {
  return regime === 'A' ? p.divisorA : p.divisorB;
}
// Dezembro de 2026: dia 1 cai numa terça-feira (calendário civil).
export function diaSemana(dia: number): number {
  return new Date(Date.UTC(2026, 11, dia)).getUTCDay();
}
const NOMES_DIA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export function rotuloDia(dia: number): string {
  return `${String(dia).padStart(2, '0')}/12 (${NOMES_DIA[diaSemana(dia)]})`;
}

export interface Semana { rotulo: string; inicio: number; fim: number; tipo: 'A' | 'mista' | 'B' }
// Semanas cheias de segunda a domingo dentro do mês. As pontas
// (1 a 6/12 e 28 a 31/12) são semanas parciais: entram na hora extra
// diária, mas não na cobrança de repouso, porque o repouso delas pode
// cair fora de dezembro. Regra declarada, editável nos parâmetros.
export const SEMANAS_CHEIAS: Semana[] = [
  { rotulo: '7 a 13/12', inicio: 7, fim: 13, tipo: 'A' },
  { rotulo: '14 a 20/12 (mista)', inicio: 14, fim: 20, tipo: 'mista' },
  { rotulo: '21 a 27/12', inicio: 21, fim: 27, tipo: 'B' },
];
export function repousosExigidos(semana: Semana, p: Parametros): number {
  if (semana.tipo === 'A') return p.repousosA;
  if (semana.tipo === 'B') return p.repousosB;
  return p.repousosMista;
}

interface RepousoFaltante {
  semana: string; exigidos: number; gozados: number; faltantes: number;
}
export type SituacaoFuncionario = 'ok' | 'hora-extra' | 'repouso-faltante'
  | 'extra-e-repouso' | 'sem-ponto';
export interface ResultadoFuncionario {
  id: string; nome: string; salarioCentavos: number;
  diasTrabalhadosA: number; diasTrabalhadosB: number;
  extrasMinA: number; extrasMinB: number;
  valorExtrasACentavos: number; valorExtrasBCentavos: number;
  valorExtrasSeDivisorAntigoCentavos: number;
  diferencaDivisorCentavos: number;
  diasComExtra: number[];
  repousosFaltantes: RepousoFaltante[];
  totalRepousoFaltante: number;
  situacao: SituacaoFuncionario;
}
export interface Resultado {
  funcionarios: ResultadoFuncionario[];
  totalExtrasCentavos: number;
  totalDiferencaDivisorCentavos: number;
  totalRepousoFaltante: number;
  funcionariosComPendencia: number;
  extrasMinA: number; extrasMinB: number;
}

function valorExtrasCentavos(
  salarioCentavos: number, minutos: number, divisor: number, adicionalBp: number,
): number {
  if (minutos <= 0 || divisor <= 0) return 0;
  const fator = 1 + adicionalBp / 10_000;
  return Math.round((salarioCentavos / divisor) * (minutos / 60) * fator);
}

export function calcularFuncionario(f: Funcionario, p: Parametros): ResultadoFuncionario {
  const porDia = new Map(f.ponto.map((d) => [d.dia, d]));
  const extrasPorDia = new Map<number, number>();
  let diasA = 0; let diasB = 0; let algumRegistro = false;

  // Dias de repouso trabalhados: nas semanas cheias, os dias
  // trabalhados além de (7 menos repousos exigidos) contam integral
  // como hora extra, no regime daquele dia.
  const diasRepousoTrabalhado = new Set<number>();
  const repousosFaltantes: RepousoFaltante[] = [];
  for (const semana of SEMANAS_CHEIAS) {
    const dias = Array.from({ length: semana.fim - semana.inicio + 1 },
      (_, i) => porDia.get(semana.inicio + i));
    const gozados = dias.filter((d) => d && (d.tipo === 'repouso' || d.tipo === 'feriado')).length;
    const exigidos = repousosExigidos(semana, p);
    if (gozados < exigidos) {
      repousosFaltantes.push({
        semana: semana.rotulo, exigidos, gozados, faltantes: exigidos - gozados,
      });
    }
    const trabalhados = dias.filter((d) => d && d.tipo === 'trabalho' && d.minutos > 0);
    const permitidos = 7 - exigidos;
    for (const excedente of trabalhados.slice(permitidos)) {
      if (excedente) diasRepousoTrabalhado.add(excedente.dia);
    }
  }

  for (let dia = 1; dia <= DIAS_MES; dia += 1) {
    const registro = porDia.get(dia);
    if (!registro || registro.tipo === 'sem-registro') continue;
    algumRegistro = true;
    if (registro.tipo !== 'trabalho' || registro.minutos <= 0) continue;
    const regime = regimeDoDia(dia, p);
    if (regime === 'A') diasA += 1; else diasB += 1;
    if (diasRepousoTrabalhado.has(dia)) {
      extrasPorDia.set(dia, registro.minutos);
    } else {
      const excesso = registro.minutos - jornadaDiaMin(regime, p);
      if (excesso > p.toleranciaMin) extrasPorDia.set(dia, excesso);
    }
  }

  let extrasMinA = 0; let extrasMinB = 0;
  for (const [dia, minutos] of extrasPorDia) {
    if (regimeDoDia(dia, p) === 'A') extrasMinA += minutos; else extrasMinB += minutos;
  }
  const valorA = valorExtrasCentavos(f.salarioCentavos, extrasMinA, p.divisorA, p.adicionalExtraBp);
  const valorB = valorExtrasCentavos(f.salarioCentavos, extrasMinB, p.divisorB, p.adicionalExtraBp);
  const valorAntigo = valorExtrasCentavos(
    f.salarioCentavos, extrasMinB, p.divisorA, p.adicionalExtraBp);
  const totalRepouso = repousosFaltantes.reduce((s, r) => s + r.faltantes, 0);
  const temExtra = extrasMinA + extrasMinB > 0;
  const situacao: SituacaoFuncionario = !algumRegistro
    ? 'sem-ponto'
    : temExtra && totalRepouso > 0 ? 'extra-e-repouso'
      : temExtra ? 'hora-extra'
        : totalRepouso > 0 ? 'repouso-faltante' : 'ok';
  return {
    id: f.id, nome: f.nome, salarioCentavos: f.salarioCentavos,
    diasTrabalhadosA: diasA, diasTrabalhadosB: diasB,
    extrasMinA, extrasMinB,
    valorExtrasACentavos: valorA, valorExtrasBCentavos: valorB,
    valorExtrasSeDivisorAntigoCentavos: valorAntigo,
    diferencaDivisorCentavos: valorB - valorAntigo,
    diasComExtra: [...extrasPorDia.keys()].sort((a, b) => a - b),
    repousosFaltantes, totalRepousoFaltante: totalRepouso, situacao,
  };
}

export function calcular(estado: Estado): Resultado {
  const funcionarios = estado.funcionarios
    .map((f) => calcularFuncionario(f, estado.parametros));
  return {
    funcionarios,
    totalExtrasCentavos: funcionarios.reduce(
      (s, f) => s + f.valorExtrasACentavos + f.valorExtrasBCentavos, 0),
    totalDiferencaDivisorCentavos: funcionarios.reduce(
      (s, f) => s + f.diferencaDivisorCentavos, 0),
    totalRepousoFaltante: funcionarios.reduce((s, f) => s + f.totalRepousoFaltante, 0),
    funcionariosComPendencia: funcionarios.filter(
      (f) => f.situacao !== 'ok' && f.situacao !== 'sem-ponto').length,
    extrasMinA: funcionarios.reduce((s, f) => s + f.extrasMinA, 0),
    extrasMinB: funcionarios.reduce((s, f) => s + f.extrasMinB, 0),
  };
}

export interface Cenario {
  nome: string; descricao: string; valorExtrasCentavos: number;
}
export function cenarios(estado: Estado): Cenario[] {
  const r = calcular(estado);
  const antigo = r.funcionarios.reduce(
    (s, f) => s + f.valorExtrasACentavos + f.valorExtrasSeDivisorAntigoCentavos, 0);
  return [
    { nome: 'Dois regimes (correto pela regra declarada)',
      descricao: 'Divisor 220 até 15/12 e divisor 210 a partir de 16/12, hora extra e repouso dia a dia',
      valorExtrasCentavos: r.totalExtrasCentavos },
    { nome: 'Folha parametrizada antiga',
      descricao: 'Divisor 220 o mês inteiro, como o sistema que ainda não virou a chave',
      valorExtrasCentavos: antigo },
  ];
}

export function parametrosVencidos(p: Parametros, hojeIso: string): boolean {
  return p.validade < hojeIso;
}
export const DIA_VIRADA = '2026-12-16';
export function diasParaVirada(hojeIso: string): number {
  const ms = Date.parse(`${DIA_VIRADA}T00:00:00Z`) - Date.parse(`${hojeIso}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

export function checklistPadrao(): ItemChecklist[] {
  const itens = [
    'Ponto de dezembro importado e conferido dia a dia, sem dia sem registro nas semanas cheias',
    'Escala ajustada a partir de 16/12: 42 horas semanais e 2 repousos, inclusive na semana mista de 14 a 20/12',
    'Divisor do salário-hora trocado de 220 para 210 a partir de 16/12 no sistema de folha',
    'Hora extra de cada regime paga com o divisor do próprio regime e adicional conferido na convenção',
    'Repouso faltante compensado ou pago, com registro por funcionário e semana',
    'Reflexo da hora extra no repouso semanal conferido com o contador',
    'Feriado de 25/12 tratado na escala e no ponto de quem trabalhou',
    'Relatório desta conferência impresso ou exportado e arquivado com o fechamento de dezembro',
  ];
  return itens.map((descricao, i) => ({ id: `item-${i + 1}`, descricao, responsavel: '', feito: false }));
}

function pontoPadrao(minutosA: number, minutosB: number, trabalhaSabado: boolean): DiaPonto[] {
  const ponto: DiaPonto[] = [];
  for (let dia = 1; dia <= DIAS_MES; dia += 1) {
    const semana = diaSemana(dia);
    if (dia === 25) { ponto.push({ dia, minutos: 0, tipo: 'feriado' }); continue; }
    const trabalha = (semana >= 1 && semana <= 5) || (trabalhaSabado && semana === 6);
    if (!trabalha) { ponto.push({ dia, minutos: 0, tipo: 'repouso' }); continue; }
    ponto.push({ dia, minutos: dia < DIA_CORTE_PADRAO ? minutosA : minutosB, tipo: 'trabalho' });
  }
  return ponto;
}

export function parametrosPadrao(): Parametros {
  return {
    diaCorte: DIA_CORTE_PADRAO,
    jornadaSemanalAMin: 44 * 60, jornadaSemanalBMin: 42 * 60,
    divisorA: 220, divisorB: 210,
    repousosA: 1, repousosB: 2, repousosMista: 2,
    diasEscala: 5, adicionalExtraBp: 5_000, toleranciaMin: 10,
    fonte: 'Jornada de 44 horas, divisor 220 e 1 repouso até 15/12/2026; 42 horas, divisor 210 e 2 repousos a partir de 16/12/2026, semana de 14 a 20/12 mista: EC 141/2026, conforme MTE e guias de folha de dezembro/2026 (análise de mercado de 19/12/2026). Adicional de hora extra de 50% é o piso usual: confira a convenção coletiva da categoria',
    atualizadoEm: '2026-12-21', validade: '2027-01-31',
  };
}

export function estadoExemplo(): Estado {
  return {
    versao: 1,
    empresa: 'Distribuidora exemplo (fictícia)',
    funcionarios: [
      // Ana segue na jornada antiga depois da virada: hora extra no regime B.
      { id: 'func-1', nome: 'Ana (exemplo)', salarioCentavos: 420_000,
        ponto: pontoPadrao(528, 528, false) },
      // Bruno trabalha sábado o mês inteiro: repouso faltante depois da virada.
      { id: 'func-2', nome: 'Bruno (exemplo)', salarioCentavos: 310_000,
        ponto: pontoPadrao(528, 504, true) },
      // Carla já está na escala nova: sem pendência.
      { id: 'func-3', nome: 'Carla (exemplo)', salarioCentavos: 560_000,
        ponto: pontoPadrao(528, 504, false) },
    ],
    parametros: parametrosPadrao(),
    checklist: checklistPadrao(),
  };
}

export function estadoVazio(): Estado {
  return {
    versao: 1, empresa: '',
    funcionarios: [{ id: 'func-1', nome: '', salarioCentavos: 0,
      ponto: Array.from({ length: DIAS_MES },
        (_, i) => ({ dia: i + 1, minutos: 0, tipo: 'sem-registro' as TipoDia })) }],
    parametros: parametrosPadrao(),
    checklist: checklistPadrao(),
  };
}

const TIPOS: TipoDia[] = ['trabalho', 'repouso', 'feriado', 'falta', 'sem-registro'];

export function importarCsv(texto: string): { funcionarios: Funcionario[]; erros: string[] } {
  const erros: string[] = [];
  if (texto.length > LIMITES.csvBytes) {
    return { funcionarios: [], erros: ['CSV acima do limite de tamanho aceito.'] };
  }
  const porNome = new Map<string, Funcionario>();
  const linhas = texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let processadas = 0;
  for (const [i, linha] of linhas.entries()) {
    if (i === 0 && /^funcionario\b/i.test(linha)) continue;
    processadas += 1;
    if (processadas > LIMITES.csvLinhas) {
      erros.push('Limite de linhas do CSV atingido.'); break;
    }
    const partes = linha.split(';').map((p) => p.trim());
    if (partes.length !== 5) {
      erros.push(`Linha ${i + 1}: formato esperado funcionario;salario;dia;minutos;tipo.`);
      continue;
    }
    const [nome, salarioTexto, diaTexto, minutosTexto, tipoTexto] = partes;
    const salario = parseReais(salarioTexto);
    const dia = Number(diaTexto);
    const minutos = Number(minutosTexto);
    const tipo = tipoTexto.toLowerCase() as TipoDia;
    if (!nome || nome.length > LIMITES.nome || salario === null
      || !Number.isInteger(dia) || dia < 1 || dia > DIAS_MES
      || !Number.isInteger(minutos) || minutos < 0 || minutos > LIMITES.minutosDia
      || !TIPOS.includes(tipo)) {
      erros.push(`Linha ${i + 1}: nome, salário, dia (1 a 31), minutos (0 a 1440) ou tipo inválido.`);
      continue;
    }
    const chave = nome.toLowerCase();
    let funcionario = porNome.get(chave);
    if (!funcionario) {
      if (porNome.size >= LIMITES.funcionarios) {
        erros.push(`Linha ${i + 1}: limite de ${LIMITES.funcionarios} funcionários atingido.`);
        continue;
      }
      funcionario = {
        id: `func-${porNome.size + 1}`, nome, salarioCentavos: salario,
        ponto: Array.from({ length: DIAS_MES },
          (_, j) => ({ dia: j + 1, minutos: 0, tipo: 'sem-registro' as TipoDia })),
      };
      porNome.set(chave, funcionario);
    } else if (funcionario.salarioCentavos !== salario) {
      erros.push(`Linha ${i + 1}: salário divergente para ${nome}; mantido o primeiro.`);
      continue;
    }
    const atual = funcionario.ponto[dia - 1];
    if (atual.tipo !== 'sem-registro') {
      erros.push(`Linha ${i + 1}: dia ${dia} repetido para ${nome}.`);
      continue;
    }
    funcionario.ponto[dia - 1] = { dia, minutos: tipo === 'trabalho' ? minutos : 0, tipo };
  }
  return { funcionarios: [...porNome.values()], erros };
}

export function exportarCsv(estado: Estado): string {
  const r = calcular(estado);
  const reais = (c: number) => (c / 100).toFixed(2).replace('.', ',');
  const linhas = ['funcionario;salario;extras_min_ate_15;extras_min_desde_16;'
    + 'valor_extras_ate_15;valor_extras_desde_16;diferenca_divisor;repouso_faltante;situacao'];
  for (const f of r.funcionarios) {
    linhas.push([
      f.nome.replace(/;/g, ','), reais(f.salarioCentavos), String(f.extrasMinA),
      String(f.extrasMinB), reais(f.valorExtrasACentavos), reais(f.valorExtrasBCentavos),
      reais(f.diferencaDivisorCentavos), String(f.totalRepousoFaltante), f.situacao,
    ].join(';'));
  }
  return linhas.join('\n');
}

export function parseReais(texto: string): number | null {
  const limpo = texto.replace(/^R\$\s?/, '').replace(/\./g, '').replace(',', '.').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(limpo)) return null;
  const centavos = Math.round(Number(limpo) * 100);
  return centavos <= LIMITES.valorCentavos ? centavos : null;
}

export function formatarReais(centavos: number): string {
  const sinal = centavos < 0 ? '−' : '';
  const abs = Math.abs(centavos);
  const inteiro = Math.floor(abs / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sinal}R$ ${inteiro},${String(abs % 100).padStart(2, '0')}`;
}

export function formatarMin(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, '0')}`;
}

export function formatarBp(bp: number): string {
  return `${(bp / 100).toFixed(2).replace('.', ',')}%`;
}

const ROTULO_SITUACAO: Record<SituacaoFuncionario, string> = {
  ok: 'sem pendência', 'hora-extra': 'hora extra a pagar',
  'repouso-faltante': 'repouso faltante', 'extra-e-repouso': 'hora extra e repouso faltante',
  'sem-ponto': 'sem ponto registrado',
};
export function rotuloSituacao(s: SituacaoFuncionario): string {
  return ROTULO_SITUACAO[s];
}

export function relatorioTexto(estado: Estado, r: Resultado): string {
  const p = estado.parametros;
  const linhas = [
    'FOLHA DOIS REGIMES: relatório de dezembro/2026 (exige conferência do departamento pessoal)',
    `Empresa: ${estado.empresa || '(sem nome)'} · funcionários ${r.funcionarios.length} · com pendência ${r.funcionariosComPendencia}`,
    `Regimes: até ${p.diaCorte - 1}/12 jornada de ${formatarMin(p.jornadaSemanalAMin)} semanais, divisor ${p.divisorA}, ${p.repousosA} repouso por semana; desde ${p.diaCorte}/12 jornada de ${formatarMin(p.jornadaSemanalBMin)}, divisor ${p.divisorB}, ${p.repousosB} repousos; semana mista de 14 a 20/12 com ${p.repousosMista} repousos exigidos pela regra declarada.`,
    `Parâmetros: ${p.fonte} · atualizados em ${p.atualizadoEm} · validade ${p.validade}`,
    `Hora extra total: ${formatarMin(r.extrasMinA)} no regime antigo e ${formatarMin(r.extrasMinB)} no regime novo, no valor de ${formatarReais(r.totalExtrasCentavos)} com adicional de ${formatarBp(p.adicionalExtraBp)}.`,
    `Se o divisor antigo (${p.divisorA}) fosse mantido o mês inteiro, a hora extra do regime novo sairia ${formatarReais(r.totalDiferencaDivisorCentavos)} menor: é a diferença a corrigir antes do fechamento.`,
    `Repousos faltantes nas semanas cheias: ${r.totalRepousoFaltante}. Semanas parciais (1 a 6/12 e 28 a 31/12) não entram na cobrança de repouso pela regra declarada.`,
  ];
  for (const f of r.funcionarios) {
    const repouso = f.repousosFaltantes.length === 0
      ? 'repouso em dia'
      : f.repousosFaltantes.map((x) => `semana ${x.semana}: faltam ${x.faltantes} de ${x.exigidos}`).join('; ');
    linhas.push(
      `- ${f.nome || '(sem nome)'}: ${rotuloSituacao(f.situacao)} · extra ${formatarMin(f.extrasMinA)} até 15/12 (${formatarReais(f.valorExtrasACentavos)}) e ${formatarMin(f.extrasMinB)} desde 16/12 (${formatarReais(f.valorExtrasBCentavos)}) · ${repouso}.`,
    );
  }
  linhas.push('Nada foi transmitido: este relatório é conferência local. Ajuste escala, divisor e pagamentos no sistema de folha e guarde o fechamento.');
  return linhas.join('\n');
}
