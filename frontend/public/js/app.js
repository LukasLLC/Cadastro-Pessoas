import { ApiError, pessoasApi } from './api.js';
import { validarPessoa } from './validador.js';
import { filtrarPessoas } from './busca.js';
import { ordenarPessoas, ultimosCadastrados } from './ordenacao.js';
import * as ui from './ui.js';

/**
 * Trava de envio: a validação roda no cliente, mas o envio é assíncrono,
 * e dois toques no botão (ou Enter repetido) disparariam dois POSTs.
 * Enquanto um envio está em curso, os seguintes são ignorados — não
 * enfileirados — e o botão fica desabilitado para o usuário ver o estado.
 */
let enviando = false;

/**
 * Cópia da última lista que veio da API. A busca filtra este array
 * no navegador, sem fazer uma nova requisição a cada tecla.
 */
let todasAsPessoas = [];

/**
 * Coluna que está ordenando a tabela e o sentido (true = A→Z).
 * Começa por nome, A→Z, que é a mesma ordem em que a API devolve.
 */
let ordem = { campo: 'nome', crescente: true };

function tratarErro(erro, mensagemPadrao) {
  if (erro instanceof ApiError) {
    ui.mostrarErros(erro.fields);
    ui.exibirMensagem(erro.message, 'erro');
    return;
  }

  console.error(erro);
  ui.exibirMensagem(mensagemPadrao, 'erro');
}

/**
 * Mostra a tabela: primeiro filtra pela busca, depois ordena pela coluna escolhida.
 * Também atualiza o quadro de últimos cadastrados.
 */
function mostrarPessoas() {
  const filtradas = filtrarPessoas(todasAsPessoas, ui.obterTextoBusca());
  const ordenadas = ordenarPessoas(filtradas, ordem.campo, ordem.crescente);

  ui.renderizarTabela(
    ordenadas,
    { aoEditar: iniciarEdicao, aoRemover: excluirPessoa },
    todasAsPessoas.length,
  );
  ui.marcarOrdenacao(ordem.campo, ordem.crescente);
  ui.renderizarUltimos(ultimosCadastrados(todasAsPessoas, 3));
}

/**
 * Clique no título de uma coluna:
 * - mesma coluna de antes → inverte (A→Z vira Z→A);
 * - outra coluna → passa a ordenar por ela, começando em A→Z.
 */
function mudarOrdenacao(campo) {
  if (ordem.campo === campo) {
    ordem.crescente = !ordem.crescente;
  } else {
    ordem = { campo: campo, crescente: true };
  }

  mostrarPessoas();
}

async function carregarPessoas() {
  ui.exibirCarregando();

  try {
    todasAsPessoas = await pessoasApi.listar();
  } catch (erro) {
    todasAsPessoas = [];
    tratarErro(erro, 'Não foi possível carregar os cadastros.');
  }

  mostrarPessoas();
}

async function iniciarEdicao(id) {
  try {
    const pessoa = await pessoasApi.buscar(id);
    ui.iniciarEdicao(pessoa);
    ui.exibirMensagem(`Editando o cadastro de ${pessoa.nome}.`, 'info');
  } catch (erro) {
    tratarErro(erro, 'Não foi possível carregar o cadastro.');
  }
}

async function salvar(evento) {
  evento.preventDefault();

  if (enviando) {
    return;
  }

  const dados = ui.obterDadosFormulario();
  const erros = validarPessoa(dados);

  if (Object.keys(erros).length > 0) {
    ui.mostrarErros(erros);
    ui.exibirMensagem('Revise os campos destacados antes de enviar.', 'erro');
    return;
  }

  ui.limparErros();
  const id = ui.obterIdEmEdicao();

  enviando = true;
  ui.definirEnvioEmAndamento(true);

  try {
    if (id === null) {
      await pessoasApi.criar(dados);
      ui.exibirMensagem('Pessoa cadastrada com sucesso.', 'sucesso');
    } else {
      await pessoasApi.atualizar(id, dados);
      ui.exibirMensagem('Cadastro atualizado com sucesso.', 'sucesso');
    }

    ui.limparFormulario();
    await carregarPessoas();
  } catch (erro) {
    tratarErro(erro, 'Não foi possível salvar o cadastro.');
  } finally {
    enviando = false;
    ui.definirEnvioEmAndamento(false);
  }
}

async function excluirPessoa(pessoa) {
  const confirmado = window.confirm(`Excluir o cadastro de "${pessoa.nome}"?`);

  if (!confirmado) {
    return;
  }

  try {
    await pessoasApi.remover(pessoa.id);

    if (ui.obterIdEmEdicao() === pessoa.id) {
      ui.limparFormulario();
    }

    ui.exibirMensagem('Cadastro excluído com sucesso.', 'sucesso');
    await carregarPessoas();
  } catch (erro) {
    tratarErro(erro, 'Não foi possível excluir o cadastro.');
  }
}

function iniciar() {
  ui.aoSubmeter(salvar);
  ui.aoCancelarEdicao(() => {
    ui.limparFormulario();
    ui.exibirMensagem('Edição cancelada.', 'info');
  });
  ui.aoLimparCampos(ui.limparCampos);
  ui.aoDigitarBusca(mostrarPessoas);
  ui.aoClicarOrdenar(mudarOrdenacao);
  ui.configurarEventosDeFormulario();
  carregarPessoas();
}

iniciar();
