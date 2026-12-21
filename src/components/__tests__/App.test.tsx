import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';
import { estadoExemplo } from '../../lib/core';

beforeEach(() => {
  window.localStorage.clear();
});

describe('App Folha Dois Regimes', () => {
  it('mostra título, virada e exemplo fictício rotulado', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Folha');
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    expect(screen.getByLabelText('Empresa')).toHaveValue('Distribuidora exemplo (fictícia)');
    expect(screen.getByText(/não substitui o departamento pessoal/)).toBeInTheDocument();
    expect(screen.getByText(/Dezembro dia a dia/)).toBeInTheDocument();
  });
  it('mostra conferência, pendências e checklist do fechamento', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Conferência antes do fechamento')).toBeInTheDocument());
    expect(screen.getByText(/2 funcionário\(s\) com pendência/)).toBeInTheDocument();
    expect(screen.getByText(/Checklist do fechamento \(0\/8\)/)).toBeInTheDocument();
    expect(screen.getByText(/semana 14 a 20\/12 \(mista\)/)).toBeInTheDocument();
  });
  it('faixa de dezembro troca o dia e mostra o regime', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /15: 15\/12 \(terça\), regime antigo/ }));
    expect(screen.getByText(/Dia escolhido:/)).toHaveTextContent('regime antigo');
    fireEvent.click(screen.getByRole('button', { name: /16: 16\/12 \(quarta\), regime novo/ }));
    expect(screen.getByText(/Dia escolhido:/)).toHaveTextContent('regime novo');
  });
  it('importa CSV do ponto e exporta resumo', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    expect(screen.getByText(/Ponto importado: 1 funcionário/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Exportar resumo CSV' }));
    expect(screen.getByText(/Resumo por funcionário exportado em CSV/)).toBeInTheDocument();
  });
  it('CSV inválido mostra erro sem quebrar a tela', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    const csv = screen.getByLabelText(/Importar CSV/);
    fireEvent.change(csv, { target: { value: 'lixo;sem;formato' } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Conferência antes do fechamento')).toBeInTheDocument();
  });
  it('editar minutos do dia recalcula e campo inválido reverte', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    const minutos = screen.getByLabelText('Minutos trabalhados');
    fireEvent.change(minutos, { target: { value: '504' } });
    fireEvent.blur(minutos);
    await waitFor(() => expect(screen.getByLabelText('Minutos trabalhados')).toHaveValue('504'));
    const campo = screen.getByLabelText('Minutos trabalhados');
    fireEvent.change(campo, { target: { value: 'abc' } });
    fireEvent.blur(campo);
    expect(screen.getByLabelText('Minutos trabalhados')).toHaveValue('504');
  });
  it('relatório imprimível abre e fecha', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Relatório imprimível' }));
    expect(screen.getByText(/relatório de dezembro\/2026/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar relatório' }));
    expect(screen.queryByText(/relatório de dezembro\/2026/)).not.toBeInTheDocument();
  });
  it('começar do zero mostra sem ponto e exemplo volta', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Começar do zero' }));
    expect(screen.getByText(/Folha em branco/)).toBeInTheDocument();
    expect(screen.getByText(/Nenhuma pendência nos dois regimes/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Exemplo fictício' }));
    expect(screen.getByText(/Exemplo fictício carregado/)).toBeInTheDocument();
  });
  it('JSON inválido é recusado e válido importa', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    const json = screen.getByLabelText('Estado em JSON');
    fireEvent.change(json, { target: { value: '{"versao":9}' } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar JSON' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/JSON inválido/);
  });
  it('editar empresa, nome, salário e tipo do dia recalcula', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText('Empresa'), { target: { value: 'Empresa real' } });
    expect(screen.getByLabelText('Empresa')).toHaveValue('Empresa real');
    const nomes = screen.getAllByLabelText('Nome');
    fireEvent.change(nomes[0], { target: { value: 'Ana Maria' } });
    expect(screen.getAllByLabelText('Nome')[0]).toHaveValue('Ana Maria');
    const salarios = screen.getAllByLabelText('Salário mensal (R$)');
    fireEvent.change(salarios[0], { target: { value: '5000,00' } });
    fireEvent.blur(salarios[0]);
    await waitFor(() => expect(screen.getAllByLabelText('Salário mensal (R$)')[0]).toHaveValue('5000,00'));
    fireEvent.change(screen.getByLabelText('Tipo do dia'), { target: { value: 'repouso' } });
    expect(screen.getByLabelText('Tipo do dia')).toHaveValue('repouso');
    fireEvent.click(screen.getByRole('button', { name: /Editar ponto de Bruno/ }));
    expect(screen.getByText(/Ponto de Bruno/)).toBeInTheDocument();
  });
  it('parâmetros editáveis: divisores, repousos, escala, adicional, fonte e datas', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    const campos: Array<[RegExp, string]> = [
      [/Divisor até 15\/12/, '220'], [/Divisor desde 16\/12/, '210'],
      [/Repousos por semana até/, '1'], [/Repousos por semana desde/, '2'],
      [/Repousos na semana mista/, '2'], [/Dias da escala/, '5'],
      [/Adicional de hora extra/, '6000'], [/Tolerância diária/, '5'],
    ];
    for (const [rotulo, valor] of campos) {
      const campo = screen.getByLabelText(rotulo);
      fireEvent.change(campo, { target: { value: valor } });
      fireEvent.blur(campo);
    }
    await waitFor(() => expect(screen.getByLabelText(/Adicional de hora extra/)).toHaveValue('6000'));
    fireEvent.change(screen.getByLabelText('Fonte dos parâmetros'),
      { target: { value: 'Fonte conferida pelo departamento pessoal' } });
    expect(screen.getByLabelText('Fonte dos parâmetros'))
      .toHaveValue('Fonte conferida pelo departamento pessoal');
    fireEvent.change(screen.getByLabelText('Atualizados em'), { target: { value: '2026-12-21' } });
    fireEvent.change(screen.getByLabelText('Validade'), { target: { value: '2027-01-31' } });
    expect(screen.getByLabelText('Validade')).toHaveValue('2027-01-31');
  });
  it('exportar e importar JSON válido, responsável do checklist', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Exportar JSON' }));
    expect(screen.getByText(/Estado exportado em JSON/)).toBeInTheDocument();
    const json = screen.getByLabelText('Estado em JSON');
    fireEvent.change(json, { target: { value: JSON.stringify(estadoExemplo()) } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar JSON' }));
    expect(screen.getByText(/Estado importado do JSON/)).toBeInTheDocument();
    const responsaveis = screen.getAllByPlaceholderText('Responsável');
    fireEvent.change(responsaveis[0], { target: { value: 'Departamento pessoal' } });
    expect(screen.getAllByPlaceholderText('Responsável')[0]).toHaveValue('Departamento pessoal');
  });
  it('campos inválidos revertem e parâmetros vencidos avisam', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    const salario = screen.getAllByLabelText('Salário mensal (R$)')[0];
    fireEvent.change(salario, { target: { value: 'abc' } });
    fireEvent.blur(salario);
    expect(screen.getAllByLabelText('Salário mensal (R$)')[0]).toHaveValue('4200,00');
    const divisor = screen.getByLabelText(/Divisor desde 16\/12/);
    fireEvent.change(divisor, { target: { value: '9999' } });
    fireEvent.blur(divisor);
    expect(screen.getByLabelText(/Divisor desde 16\/12/)).toHaveValue('210');
    const vencido = estadoExemplo();
    vencido.parametros.validade = '2020-01-01';
    vencido.funcionarios[0].nome = '';
    const json = screen.getByLabelText('Estado em JSON');
    fireEvent.change(json, { target: { value: JSON.stringify(vencido) } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar JSON' }));
    await waitFor(() => expect(screen.getByText(/PARÂMETROS VENCIDOS/)).toBeInTheDocument());
    expect(screen.getByText(/Funcionário 1/)).toBeInTheDocument();
  });
  it('checklist marca item e conta', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    const caixas = screen.getAllByRole('checkbox');
    fireEvent.click(caixas[0]);
    expect(screen.getByText(/Checklist do fechamento \(1\/8\)/)).toBeInTheDocument();
  });
});

describe('estados de UI (carregando, vazio, erro, sucesso, desabilitado)', () => {
  it('carregando: skeleton com role=status e aria-busy até o estado salvo abrir', async () => {
    // IPC do desktop pendente: o carregando fica visível até liberar.
    let liberar: (valor: unknown) => void = () => undefined;
    window.folhaDoisRegimes = {
      carregarEstado: () => new Promise((resolve) => { liberar = resolve; }),
      salvarEstado: async () => true,
      infoApp: async () => ({ version: '1.0.0', platform: 'linux' }),
    };
    const { container } = render(<App />);
    // Antes da leitura assíncrona terminar, só o esqueleto aparece:
    // nenhum formulário pela metade e nenhum salto de layout depois.
    expect(screen.getByRole('status', { name: 'Carregando o fechamento salvo' })).toBeInTheDocument();
    expect(screen.getByText(/Carregando o fechamento salvo/)).toHaveClass('carregando');
    expect(container.querySelector('main')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByLabelText('Empresa')).not.toBeInTheDocument();
    liberar(null);
    delete window.folhaDoisRegimes;
    await waitFor(() =>
      expect(screen.queryByRole('status', { name: 'Carregando o fechamento salvo' })).not.toBeInTheDocument());
    expect(container.querySelector('main')).toHaveAttribute('aria-busy', 'false');
    expect(screen.getByLabelText('Empresa')).toBeInTheDocument();
  });
  it('vazio: folha sem ponto nomeia o vazio e a próxima ação, exemplo preenche', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    expect(screen.queryByText(/Nenhum ponto registrado ainda/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Começar do zero' }));
    const vazio = screen.getByText(/Nenhum ponto registrado ainda/);
    expect(vazio).toHaveClass('vazio');
    expect(vazio).toHaveTextContent(/importar o CSV do ponto de dezembro/);
    fireEvent.click(screen.getByRole('button', { name: 'Exemplo fictício' }));
    expect(screen.queryByText(/Nenhum ponto registrado ainda/)).not.toBeInTheDocument();
  });
  it('erro com recuperação: CSV inválido alerta e o válido limpa o erro', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    const csv = screen.getByLabelText(/Importar CSV/);
    fireEvent.change(csv, { target: { value: 'lixo;sem;formato' } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    expect(screen.getByRole('alert')).toHaveClass('erro');
    fireEvent.change(csv, {
      target: { value: 'funcionario;salario;dia;minutos;tipo\nAna;4200,00;16;528;trabalho' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText(/Ponto importado: 1 funcionário/)).toHaveClass('sucesso');
  });
  it('sucesso: confirmação em role=status após importar', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    const sucesso = screen.getByText(/Ponto importado: 1 funcionário/);
    expect(sucesso).toHaveClass('sucesso');
    expect(sucesso).toHaveAttribute('role', 'status');
  });
  it('desabilitado: importar sem entrada fica desabilitado e libera ao digitar', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    const importarJson = screen.getByRole('button', { name: 'Importar JSON' });
    expect(importarJson).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Estado em JSON'), { target: { value: '{}' } });
    expect(importarJson).toBeEnabled();
    const importarCsv = screen.getByRole('button', { name: 'Importar CSV' });
    expect(importarCsv).toBeEnabled();
    fireEvent.change(screen.getByLabelText(/Importar CSV/), { target: { value: '   ' } });
    expect(importarCsv).toBeDisabled();
  });
});
