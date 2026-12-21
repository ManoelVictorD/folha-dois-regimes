// Validação Zod: renderer (importação/localStorage) e main do Electron
// (nunca se confia no renderer, baseline D2).
import { z } from 'zod';
import { DIAS_MES, LIMITES } from './core';

const centavos = z.number().int().min(0).max(LIMITES.valorCentavos);
const bp = z.number().int().min(0).max(LIMITES.bp);
const dataIso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const diaPontoSchema = z.object({
  dia: z.number().int().min(1).max(DIAS_MES),
  minutos: z.number().int().min(0).max(LIMITES.minutosDia),
  tipo: z.enum(['trabalho', 'repouso', 'feriado', 'falta', 'sem-registro']),
});

const funcionarioSchema = z.object({
  id: z.string().trim().min(1).max(60),
  nome: z.string().trim().max(LIMITES.nome),
  salarioCentavos: centavos,
  ponto: z.array(diaPontoSchema).length(DIAS_MES)
    .refine((ponto) => ponto.every((d, i) => d.dia === i + 1),
      'ponto fora da ordem dos dias 1 a 31 de dezembro'),
});

const parametrosSchema = z.object({
  diaCorte: z.number().int().min(2).max(31),
  jornadaSemanalAMin: z.number().int().min(60).max(80 * 60),
  jornadaSemanalBMin: z.number().int().min(60).max(80 * 60),
  divisorA: z.number().int().min(1).max(400),
  divisorB: z.number().int().min(1).max(400),
  repousosA: z.number().int().min(0).max(7),
  repousosB: z.number().int().min(0).max(7),
  repousosMista: z.number().int().min(0).max(7),
  diasEscala: z.number().int().min(1).max(7),
  adicionalExtraBp: bp,
  toleranciaMin: z.number().int().min(0).max(240),
  fonte: z.string().trim().max(LIMITES.campo),
  atualizadoEm: dataIso, validade: dataIso,
});

const itemChecklistSchema = z.object({
  id: z.string().trim().min(1).max(60),
  descricao: z.string().trim().max(300),
  responsavel: z.string().trim().max(80),
  feito: z.boolean(),
});

export const estadoSchema = z.object({
  versao: z.literal(1),
  empresa: z.string().trim().max(LIMITES.empresa),
  funcionarios: z.array(funcionarioSchema).min(1).max(LIMITES.funcionarios),
  parametros: parametrosSchema,
  checklist: z.array(itemChecklistSchema).max(LIMITES.checklist),
});

export function importarJSON(texto: string) {
  if (typeof texto !== 'string' || texto.length > 5_000_000) return null;
  try {
    const parsed = estadoSchema.safeParse(JSON.parse(texto));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
