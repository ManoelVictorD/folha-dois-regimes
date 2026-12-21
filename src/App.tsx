import { useEffect, useMemo, useState } from 'react';
import {
  DIAS_MES, calcular, cenarios, diasParaVirada, estadoExemplo, estadoVazio,
  exportarCsv, formatarBp, formatarMin, formatarReais, importarCsv,
  jornadaDiaMin, parametrosVencidos, parseReais, regimeDoDia, relatorioTexto,
  rotuloDia, rotuloSituacao, type Estado, type Funcionario, type TipoDia,
} from './lib/core';
import { estadoSchema, importarJSON } from './lib/validate';
import { cifrarTexto, decifrarTexto, ehCifrado } from './lib/cofre';

declare global {
  interface Window {
    folhaDoisRegimes?: {
      carregarEstado: () => Promise<unknown>;
      salvarEstado: (estado: unknown) => Promise<boolean>;
      infoApp: () => Promise<{ version: string; platform: string }>;
    };
  }
}

const CHAVE_LOCAL = 'folha-dois-regimes-estado-v1';
const hojeIso = () => new Date().toISOString().slice(0, 10);
const TIPOS: Array<[TipoDia, string]> = [
  ['trabalho', 'Trabalho'], ['repouso', 'Repouso'], ['feriado', 'Feriado'],
  ['falta', 'Falta'], ['sem-registro', 'Sem registro'],
];

function CampoReais(props: {
  rotulo: string; centavos: number; aoMudar: (centavos: number) => void; id: string;
}) {
  const [texto, setTexto] = useState((props.centavos / 100).toFixed(2).replace('.', ','));
  return (
    <div className="campo">
      <label htmlFor={props.id}>{props.rotulo}</label>
      <input id={props.id} inputMode="decimal" value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onBlur={() => {
          const v = parseReais(texto);
          if (v !== null) props.aoMudar(v);
          else setTexto((props.centavos / 100).toFixed(2).replace('.', ','));
        }} />
    </div>
  );
}

function CampoInteiro(props: {
  rotulo: string; valor: number; minimo: number; maximo: number;
  aoMudar: (valor: number) => void; id: string; ajuda?: string;
}) {
  const [texto, setTexto] = useState(String(props.valor));
  return (
    <div className="campo">
      <label htmlFor={props.id}>{props.rotulo}</label>
      <input id={props.id} inputMode="numeric" value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onBlur={() => {
          const v = Number(texto);
          if (Number.isInteger(v) && v >= props.minimo && v <= props.maximo) props.aoMudar(v);
          else setTexto(String(props.valor));
        }} />
      {props.ajuda ? <small>{props.ajuda}</small> : null}
    </div>
  );
}

function EsqueletoCarregando() {
  return (
    <>
      <div className="esqueleto esqueleto-aviso" aria-hidden="true" />
      <p className="carregando" role="status" aria-label="Carregando o fechamento salvo">
        Carregando o fechamento salvo…
      </p>
      <div className="grade" aria-hidden="true">
        {[0, 1, 2].map((cartao) => (
          <section key={cartao} className={`cartao esqueleto-cartao esqueleto-cartao-${cartao}`}>
            <div className="esqueleto esqueleto-titulo" />
            {Array.from({ length: 7 }, (_, linha) => (
              <div key={linha} className={`esqueleto esqueleto-linha${linha % 3 === 2 ? ' curta' : ''}`} />
            ))}
          </section>
        ))}
      </div>
    </>
  );
}

export default function App() {
  const [estado, setEstado] = useState<Estado>(() => estadoExemplo());
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [csv, setCsv] = useState(
    'funcionario;salario;dia;minutos;tipo\nAna (exemplo);4200,00;16;528;trabalho');
  const [jsonTexto, setJsonTexto] = useState('');
  const [mostrarRelatorio, setMostrarRelatorio] = useState(false);
  const [carregado, setCarregado] = useState(false);
  const [funcSelecionado, setFuncSelecionado] = useState(0);
  const [diaSelecionado, setDiaSelecionado] = useState(16);

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        if (window.folhaDoisRegimes) {
          const bruto = await window.folhaDoisRegimes.carregarEstado();
          const parsed = estadoSchema.safeParse(bruto);
          if (vivo && parsed.success) setEstado(parsed.data);
        } else {
          const bruto = window.localStorage.getItem(CHAVE_LOCAL);
          const claro = bruto && ehCifrado(bruto)
            ? await decifrarTexto(bruto, 'cofre-folha-dois-regimes') : bruto;
          if (claro) {
            const parsed = estadoSchema.safeParse(JSON.parse(claro));
            if (vivo && parsed.success) setEstado(parsed.data);
          }
        }
      } catch { /* estado ilegível: mantém o exemplo rotulado */ }
      if (vivo) setCarregado(true);
    })();
    return () => { vivo = false; };
  }, []);

  useEffect(() => {
    if (!carregado) return;
    const t = setTimeout(() => {
      if (window.folhaDoisRegimes) void window.folhaDoisRegimes.salvarEstado(estado);
      else {
        void cifrarTexto(JSON.stringify(estado), 'cofre-folha-dois-regimes').then((cifrado) => {
          try { window.localStorage.setItem(CHAVE_LOCAL, cifrado); } catch { /* sem espaço */ }
        });
      }
    }, 400);
    return () => clearTimeout(t);
  }, [estado, carregado]);

  const resultado = useMemo(() => calcular(estado), [estado]);
  const listaCenarios = useMemo(() => cenarios(estado), [estado]);
  const dias = diasParaVirada(hojeIso());
  const vencido = parametrosVencidos(estado.parametros, hojeIso());
  const feitos = estado.checklist.filter((i) => i.feito).length;
  const p = estado.parametros;
  const indiceFunc = Math.min(funcSelecionado, estado.funcionarios.length - 1);
  const funcionario = estado.funcionarios[indiceFunc];
  const registroDia = funcionario.ponto[diaSelecionado - 1];
  const regimeDia = regimeDoDia(diaSelecionado, p);
  const maiorBarra = Math.max(resultado.extrasMinA, resultado.extrasMinB, 1);
  const semPonto = estado.funcionarios.every((f) =>
    f.ponto.every((d) => d.tipo === 'sem-registro'));

  const mudarParam = (campo: keyof Estado['parametros'], valor: number | string) =>
    setEstado((e) => ({ ...e, parametros: { ...e.parametros, [campo]: valor } }));
  const mudarFuncionario = (indice: number, mudanca: Partial<Funcionario>) =>
    setEstado((e) => ({
      ...e,
      funcionarios: e.funcionarios.map((x, j) => (j === indice ? { ...x, ...mudanca } : x)),
    }));
  const mudarDia = (mudanca: Partial<{ minutos: number; tipo: TipoDia }>) =>
    mudarFuncionario(indiceFunc, {
      ponto: funcionario.ponto.map((d) => (d.dia === diaSelecionado ? { ...d, ...mudanca } : d)),
    });

  const importarCsvAgora = () => {
    const { funcionarios, erros } = importarCsv(csv);
    if (funcionarios.length === 0) {
      setErro(erros.join(' ') || 'Nenhuma linha válida no CSV.'); setMensagem(''); return;
    }
    setEstado((e) => ({ ...e, funcionarios }));
    setFuncSelecionado(0);
    setErro(erros.join(' '));
    setMensagem(`Ponto importado: ${funcionarios.length} funcionário(s) de dezembro.`);
  };

  const baixar = (nome: string, conteudo: string, tipo: string) => {
    const blob = new Blob([conteudo], { type: tipo });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = nome; a.click();
    URL.revokeObjectURL(url);
  };

  const importarJsonAgora = () => {
    const parsed = importarJSON(jsonTexto);
    if (!parsed) { setErro('JSON inválido ou fora do formato esperado. Nada foi alterado.'); return; }
    setEstado(parsed); setFuncSelecionado(0); setErro('');
    setMensagem('Estado importado do JSON.');
  };

  return (
    <main className="pagina" aria-busy={!carregado}>
      <header className="cabecalho">
        <div>
          <h1>Folha <span className="destaque">Dois Regimes</span></h1>
          <p>
            Dezembro/2026 muda de regra no meio do mês: 44 horas e divisor 220
            até 15/12, 42 horas e divisor 210 a partir de 16/12, com a semana
            de 14 a 20/12 mista. Importe ponto e salário, separe os regimes
            dia a dia e ache hora extra e repouso faltante antes de fechar.
            Tudo local: nenhum dado sai desta máquina.
          </p>
        </div>
        <div className="prazo" role="status">
          <strong>{dias > 0 ? `${dias} dia${dias === 1 ? '' : 's'}` : dias === 0 ? 'hoje' : 'já virou'}</strong>
          <span>{dias >= 0 ? 'para a virada de 16/12/2026' : 'a virada de 16/12/2026 já passou: confira o fechamento'}</span>
        </div>
      </header>

      {!carregado ? <EsqueletoCarregando /> : (<>
      <div className={vencido ? 'aviso vencido' : 'aviso'} role="note">
        Conferência educativa com regra declarada e parâmetros editáveis: não
        substitui o departamento pessoal nem o sistema de folha. Fonte: {p.fonte} ·
        atualizados em {p.atualizadoEm} · validade {p.validade}
        {vencido ? ' · PARÂMETROS VENCIDOS: atualize antes de fechar.' : '.'}
      </div>
      {mensagem ? <p className="sucesso" role="status">{mensagem}</p> : null}
      {erro ? <p className="erro" role="alert">{erro}</p> : null}

      <section className="faixa-mes" aria-labelledby="titulo-faixa">
        <div className="faixa-cabecalho">
          <h2 id="titulo-faixa">Dezembro dia a dia</h2>
          <p>
            <span className="selo regime-a">até 15/12: {formatarMin(p.jornadaSemanalAMin)} semanais, divisor {p.divisorA}, {p.repousosA} repouso</span>{' '}
            <span className="selo regime-b">desde 16/12: {formatarMin(p.jornadaSemanalBMin)} semanais, divisor {p.divisorB}, {p.repousosB} repousos</span>
          </p>
        </div>
        <div className="dias" role="group" aria-label="Escolher o dia de dezembro para editar o ponto">
          {Array.from({ length: DIAS_MES }, (_, i) => i + 1).map((dia) => (
            <button key={dia} type="button"
              className={`dia regime-${regimeDoDia(dia, p).toLowerCase()}${dia === diaSelecionado ? ' selecionado' : ''}${dia >= 14 && dia <= 20 ? ' semana-mista' : ''}`}
              aria-pressed={dia === diaSelecionado}
              aria-label={`${dia}: ${rotuloDia(dia)}, regime ${regimeDoDia(dia, p) === 'A' ? 'antigo' : 'novo'}`}
              onClick={() => setDiaSelecionado(dia)}>
              {dia}
            </button>
          ))}
        </div>
        <p className="faixa-legenda">
          Dia escolhido: <strong>{rotuloDia(diaSelecionado)}</strong>, regime {regimeDia === 'A' ? 'antigo' : 'novo'},
          jornada do dia de {formatarMin(jornadaDiaMin(regimeDia, p))} na escala de {p.diasEscala} dias.
          A faixa com contorno é a semana mista de 14 a 20/12.
        </p>
      </section>

      <div className="grade">
        <section className="cartao" aria-labelledby="titulo-equipe">
          <h2 id="titulo-equipe">Equipe e ponto</h2>
          {semPonto ? (
            <p className="vazio" role="status">
              Nenhum ponto registrado ainda: a conferência fica vazia até você
              importar o CSV do ponto de dezembro ou registrar os dias um a um
              na faixa do mês.
            </p>
          ) : null}
          <div className="campo">
            <label htmlFor="empresa">Empresa</label>
            <input id="empresa" value={estado.empresa} maxLength={120}
              onChange={(e) => setEstado((s) => ({ ...s, empresa: e.target.value }))} />
          </div>
          {estado.funcionarios.map((f, i) => (
            <fieldset key={f.id} className={`funcionario ${resultado.funcionarios[i].situacao}`}>
              <legend>{f.nome || `Funcionário ${i + 1}`} · {rotuloSituacao(resultado.funcionarios[i].situacao)}</legend>
              <div className="campo">
                <label htmlFor={`nome-${f.id}`}>Nome</label>
                <input id={`nome-${f.id}`} value={f.nome} maxLength={80}
                  onChange={(e) => mudarFuncionario(i, { nome: e.target.value })} />
              </div>
              <CampoReais key={`${f.id}-salario-${f.salarioCentavos}`} id={`salario-${f.id}`}
                rotulo="Salário mensal (R$)" centavos={f.salarioCentavos}
                aoMudar={(v) => mudarFuncionario(i, { salarioCentavos: v })} />
              <p className="resumo-ponto">
                Trabalhou {resultado.funcionarios[i].diasTrabalhadosA} dia(s) no regime antigo e{' '}
                {resultado.funcionarios[i].diasTrabalhadosB} no novo. Extra:{' '}
                {formatarMin(resultado.funcionarios[i].extrasMinA)} até 15/12 e{' '}
                {formatarMin(resultado.funcionarios[i].extrasMinB)} desde 16/12.
              </p>
              <button type="button" className="secundario"
                aria-pressed={i === indiceFunc}
                onClick={() => setFuncSelecionado(i)}>
                Editar ponto de {f.nome || `funcionário ${i + 1}`}
              </button>
            </fieldset>
          ))}
          <h3>Ponto de {funcionario.nome || 'funcionário'} em {rotuloDia(diaSelecionado)}</h3>
          <div className="dupla">
            <div className="campo">
              <label htmlFor="tipo-dia">Tipo do dia</label>
              <select id="tipo-dia" value={registroDia.tipo}
                onChange={(e) => mudarDia({ tipo: e.target.value as TipoDia })}>
                {TIPOS.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
              </select>
            </div>
            <CampoInteiro key={`min-${indiceFunc}-${diaSelecionado}-${registroDia.minutos}`}
              id="minutos-dia" rotulo="Minutos trabalhados" valor={registroDia.minutos}
              minimo={0} maximo={1440} aoMudar={(v) => mudarDia({ minutos: v })}
              ajuda={`${formatarMin(registroDia.minutos)} no dia; jornada do regime: ${formatarMin(jornadaDiaMin(regimeDia, p))}.`} />
          </div>
          <div className="campo">
            <label htmlFor="csv">Importar CSV (funcionario;salario;dia;minutos;tipo)</label>
            <textarea id="csv" rows={4} value={csv} onChange={(e) => setCsv(e.target.value)} />
          </div>
          <div className="acoes nao-imprimir">
            <button type="button" onClick={importarCsvAgora} disabled={!csv.trim()}>
              Importar CSV
            </button>
            <button type="button" className="secundario"
              onClick={() => { baixar('folha-dois-regimes-resumo.csv', exportarCsv(estado), 'text/csv'); setMensagem('Resumo por funcionário exportado em CSV.'); }}>
              Exportar resumo CSV
            </button>
            <button type="button" className="secundario"
              onClick={() => { setEstado(estadoExemplo()); setFuncSelecionado(0); setMensagem('Exemplo fictício carregado.'); }}>
              Exemplo fictício
            </button>
            <button type="button" className="secundario"
              onClick={() => { setEstado(estadoVazio()); setFuncSelecionado(0); setMensagem('Folha em branco: importe o ponto real de dezembro.'); }}>
              Começar do zero
            </button>
          </div>
        </section>

        <section className="cartao" aria-labelledby="titulo-conferencia">
          <h2 id="titulo-conferencia">Conferência antes do fechamento</h2>
          <div className={`veredito ${resultado.funcionariosComPendencia === 0 ? 'positivo' : 'negativo'}`}>
            <span className="rotulo">Veredito de dezembro</span>
            <p className="grande">
              {resultado.funcionariosComPendencia === 0
                ? 'Nenhuma pendência nos dois regimes'
                : `${resultado.funcionariosComPendencia} funcionário(s) com pendência`}
            </p>
            <p>
              Hora extra total de {formatarReais(resultado.totalExtrasCentavos)} e{' '}
              {resultado.totalRepousoFaltante} repouso(s) faltante(s) nas semanas cheias.
              Manter o divisor {p.divisorA} o mês inteiro pagaria{' '}
              {formatarReais(resultado.totalDiferencaDivisorCentavos)} a menos na hora
              extra do regime novo.
            </p>
          </div>
          <div className="barras" aria-label="Hora extra por regime">
            {([
              ['Extra até 15/12', resultado.extrasMinA, 'regime-a'],
              ['Extra desde 16/12', resultado.extrasMinB, 'regime-b'],
            ] as Array<[string, number, string]>).map(([rotulo, valor, classe]) => (
              <div className="barra-linha" key={rotulo}>
                <span>{rotulo}</span>
                <div className="barra-trilho">
                  <div className={`barra ${classe}`} style={{ width: `${Math.max(0, (valor / maiorBarra) * 100)}%` }} />
                </div>
                <span className="valor">{formatarMin(valor)}</span>
              </div>
            ))}
          </div>
          <div className="kpis">
            <div className="kpi"><span className="rotulo">Hora extra total</span><div className="valor">{formatarReais(resultado.totalExtrasCentavos)}</div></div>
            <div className="kpi"><span className="rotulo">Diferença do divisor</span><div className="valor">{formatarReais(resultado.totalDiferencaDivisorCentavos)}</div></div>
            <div className="kpi"><span className="rotulo">Repouso faltante</span><div className="valor">{resultado.totalRepousoFaltante}</div></div>
            <div className="kpi"><span className="rotulo">Com pendência</span><div className="valor">{resultado.funcionariosComPendencia}/{resultado.funcionarios.length}</div></div>
          </div>
          <h3>Funcionário a funcionário</h3>
          <table>
            <thead><tr><th>Funcionário</th><th>Situação</th><th className="numero">Extra até 15/12</th><th className="numero">Extra desde 16/12</th></tr></thead>
            <tbody>
              {resultado.funcionarios.map((f) => (
                <tr key={f.id} className={f.situacao}>
                  <td>{f.nome || '(sem nome)'}</td>
                  <td>{rotuloSituacao(f.situacao)}</td>
                  <td className="numero">{formatarMin(f.extrasMinA)} · {formatarReais(f.valorExtrasACentavos)}</td>
                  <td className="numero">{formatarMin(f.extrasMinB)} · {formatarReais(f.valorExtrasBCentavos)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3>Repouso semana a semana</h3>
          {resultado.totalRepousoFaltante === 0 ? (
            <p>Nenhum repouso faltante nas semanas cheias de 7 a 13, 14 a 20 e 21 a 27/12. As pontas do mês não entram na cobrança pela regra declarada.</p>
          ) : (
            <ul className="pendencias">
              {resultado.funcionarios.flatMap((f) => f.repousosFaltantes.map((r) => (
                <li key={`${f.id}-${r.semana}`}>
                  <strong>{f.nome || '(sem nome)'}</strong>, semana {r.semana}: gozou {r.gozados} de {r.exigidos} repouso(s), faltam {r.faltantes}.
                </li>
              )))}
            </ul>
          )}
          <h3>Cenários</h3>
          <table>
            <thead><tr><th>Cenário</th><th className="numero">Hora extra</th></tr></thead>
            <tbody>
              {listaCenarios.map((c) => (
                <tr key={c.nome}>
                  <td><strong>{c.nome}</strong><br /><small>{c.descricao}</small></td>
                  <td className="numero">{formatarReais(c.valorExtrasCentavos)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="acoes nao-imprimir">
            <button type="button" onClick={() => setMostrarRelatorio((v) => !v)}>
              {mostrarRelatorio ? 'Ocultar relatório' : 'Relatório imprimível'}
            </button>
            <button type="button" className="secundario" onClick={() => window.print()}>Imprimir</button>
          </div>
          {mostrarRelatorio
            ? <pre className="relatorio" style={{ marginTop: 16 }}>{relatorioTexto(estado, resultado)}</pre>
            : null}
        </section>

        <section className="cartao" aria-labelledby="titulo-parametros">
          <h2 id="titulo-parametros">Parâmetros com fonte e data</h2>
          <div className="dupla">
            <CampoInteiro key={`divA-${p.divisorA}`} id="divisor-a" rotulo="Divisor até 15/12"
              valor={p.divisorA} minimo={1} maximo={400}
              aoMudar={(v) => mudarParam('divisorA', v)} />
            <CampoInteiro key={`divB-${p.divisorB}`} id="divisor-b" rotulo="Divisor desde 16/12"
              valor={p.divisorB} minimo={1} maximo={400}
              aoMudar={(v) => mudarParam('divisorB', v)} />
          </div>
          <div className="dupla">
            <CampoInteiro key={`repA-${p.repousosA}`} id="repousos-a" rotulo="Repousos por semana até 15/12"
              valor={p.repousosA} minimo={0} maximo={7}
              aoMudar={(v) => mudarParam('repousosA', v)} />
            <CampoInteiro key={`repB-${p.repousosB}`} id="repousos-b" rotulo="Repousos por semana desde 16/12"
              valor={p.repousosB} minimo={0} maximo={7}
              aoMudar={(v) => mudarParam('repousosB', v)} />
          </div>
          <div className="dupla">
            <CampoInteiro key={`repM-${p.repousosMista}`} id="repousos-mista" rotulo="Repousos na semana mista"
              valor={p.repousosMista} minimo={0} maximo={7}
              aoMudar={(v) => mudarParam('repousosMista', v)}
              ajuda="Regra declarada: a semana de 14 a 20/12 já exige o repouso novo." />
            <CampoInteiro key={`escala-${p.diasEscala}`} id="dias-escala" rotulo="Dias da escala por semana"
              valor={p.diasEscala} minimo={1} maximo={7}
              aoMudar={(v) => mudarParam('diasEscala', v)}
              ajuda={`Jornada do dia: ${formatarMin(jornadaDiaMin('A', p))} no regime antigo e ${formatarMin(jornadaDiaMin('B', p))} no novo.`} />
          </div>
          <div className="dupla">
            <CampoInteiro key={`adicional-${p.adicionalExtraBp}`} id="adicional" rotulo="Adicional de hora extra (pontos-base)"
              valor={p.adicionalExtraBp} minimo={0} maximo={10000}
              aoMudar={(v) => mudarParam('adicionalExtraBp', v)}
              ajuda={`5000 pontos-base são ${formatarBp(5000)}. Confira a convenção coletiva.`} />
            <CampoInteiro key={`tolerancia-${p.toleranciaMin}`} id="tolerancia" rotulo="Tolerância diária (minutos)"
              valor={p.toleranciaMin} minimo={0} maximo={240}
              aoMudar={(v) => mudarParam('toleranciaMin', v)} />
          </div>
          <div className="campo">
            <label htmlFor="fonte">Fonte dos parâmetros</label>
            <textarea id="fonte" rows={4} value={p.fonte} maxLength={400}
              onChange={(e) => mudarParam('fonte', e.target.value)} />
          </div>
          <div className="dupla">
            <div className="campo">
              <label htmlFor="atualizado">Atualizados em</label>
              <input id="atualizado" type="date" value={p.atualizadoEm}
                onChange={(e) => mudarParam('atualizadoEm', e.target.value)} />
            </div>
            <div className="campo">
              <label htmlFor="validade">Validade</label>
              <input id="validade" type="date" value={p.validade}
                onChange={(e) => mudarParam('validade', e.target.value)} />
            </div>
          </div>

          <h3>Checklist do fechamento ({feitos}/{estado.checklist.length})</h3>
          <ul className="checklist">
            {estado.checklist.map((item, i) => (
              <li key={item.id}>
                <input type="checkbox" checked={item.feito} aria-label={`Marcar: ${item.descricao}`}
                  onChange={(e) => setEstado((s) => ({
                    ...s, checklist: s.checklist.map((x, j) => (j === i ? { ...x, feito: e.target.checked } : x)),
                  }))} />
                <div>
                  <span className={item.feito ? 'feito' : ''}>{item.descricao}</span>
                  <input type="text" placeholder="Responsável" aria-label={`Responsável: ${item.descricao}`}
                    value={item.responsavel} maxLength={80}
                    onChange={(e) => setEstado((s) => ({
                      ...s, checklist: s.checklist.map((x, j) => (j === i ? { ...x, responsavel: e.target.value } : x)),
                    }))} />
                </div>
              </li>
            ))}
          </ul>

          <h3>Exportar e importar (JSON)</h3>
          <div className="campo">
            <label htmlFor="json">Estado em JSON</label>
            <textarea id="json" rows={4} value={jsonTexto} onChange={(e) => setJsonTexto(e.target.value)}
              placeholder="Cole aqui um estado exportado para importar" />
          </div>
          <div className="acoes nao-imprimir">
            <button type="button"
              onClick={() => {
                baixar('folha-dois-regimes-estado.json', JSON.stringify(estado, null, 2), 'application/json');
                setMensagem('Estado exportado em JSON (nada saiu da máquina além do arquivo que você salvou).');
              }}>
              Exportar JSON
            </button>
            <button type="button" className="secundario" onClick={importarJsonAgora}
              disabled={!jsonTexto.trim()}>
              Importar JSON
            </button>
          </div>
        </section>
      </div>
      </>)}

      <footer className="rodape">
        <p>
          Folha Dois Regimes: aplicativo desktop local e gratuito, com demo web
          do mesmo núcleo. Não acessa sistema de folha, não transmite nada e
          não envia dado: a conferência é sua, com o departamento pessoal.
          Código aberto (MIT).
        </p>
      </footer>
    </main>
  );
}
