import { formatarCpf } from '../cpf.js';

/**
 * Tabela de cadastros: estado de carregamento e renderização das linhas.
 * Consulta o DOM sob demanda (sem efeito colateral no import).
 */

const TOTAL_COLUNAS = 5;

function elemento(seletor) {
  return document.querySelector(seletor);
}

export function exibirCarregando() {
  const corpoTabela = elemento('#corpo-tabela');
  corpoTabela.replaceChildren();

  const linha = document.createElement('tr');
  const celula = document.createElement('td');
  celula.colSpan = TOTAL_COLUNAS;
  celula.className = 'tabela-carregando';
  celula.textContent = 'Carregando cadastros...';
  linha.append(celula);
  corpoTabela.append(linha);

  elemento('#estado-vazio').hidden = true;
  elemento('#sem-resultado').hidden = true;
  elemento('#contador').textContent = '';
}

/**
 * Desenha as linhas da tabela.
 *
 * `pessoas` é a lista que vai aparecer (já filtrada pela busca).
 * `total` é quantas pessoas existem no cadastro, para o contador.
 */
export function renderizarTabela(pessoas, acoes, total = pessoas.length) {
  const corpoTabela = elemento('#corpo-tabela');
  corpoTabela.replaceChildren();

  pessoas.forEach((pessoa) => {
    corpoTabela.append(criarLinha(pessoa, acoes));
  });

  const cadastroVazio = total === 0;
  const buscaSemResultado = total > 0 && pessoas.length === 0;

  elemento('#estado-vazio').hidden = !cadastroVazio;
  elemento('#sem-resultado').hidden = !buscaSemResultado;
  elemento('#resumo-total').textContent = String(total);

  let textoContador = '';

  if (pessoas.length !== total) {
    textoContador = `Mostrando ${pessoas.length} de ${total} pessoas.`;
  } else if (total === 1) {
    textoContador = '1 pessoa cadastrada.';
  } else if (total > 1) {
    textoContador = `${total} pessoas cadastradas.`;
  }

  elemento('#contador').textContent = textoContador;
}

/** Pega a primeira letra do primeiro e do último nome: "Maria da Silva" → "MS". */
function iniciais(nome) {
  const partes = nome.trim().split(' ');
  const primeira = partes[0].charAt(0);
  const ultima = partes.length > 1 ? partes[partes.length - 1].charAt(0) : '';

  return (primeira + ultima).toUpperCase();
}

function criarLinha(pessoa, acoes) {
  const linha = document.createElement('tr');
  linha.append(
    criarCelulaNome(pessoa.nome),
    criarCelula(formatarCpf(pessoa.cpf), 'CPF', 'texto-cpf'),
    criarCelula(pessoa.rg, 'RG'),
    criarCelula(pessoa.nome_genitora, 'Mãe'),
    criarCelulaAcoes(pessoa, acoes),
  );

  return linha;
}

/**
 * `rotulo` vai no atributo data-label: no celular a tabela vira uma
 * lista de cartões e o CSS mostra esse rótulo antes de cada valor.
 */
function criarCelula(texto, rotulo, classe = '') {
  const celula = document.createElement('td');
  celula.textContent = texto;
  celula.dataset.label = rotulo;

  if (classe !== '') {
    celula.className = classe;
  }

  return celula;
}

function criarCelulaNome(nome) {
  const celula = document.createElement('td');
  celula.dataset.label = 'Nome';

  const caixa = document.createElement('div');
  caixa.className = 'celula-nome';

  const avatar = document.createElement('span');
  avatar.className = 'avatar';
  avatar.setAttribute('aria-hidden', 'true');
  avatar.textContent = iniciais(nome);

  const texto = document.createElement('span');
  texto.textContent = nome;

  caixa.append(avatar, texto);
  celula.append(caixa);

  return celula;
}

function criarCelulaAcoes(pessoa, { aoEditar, aoRemover }) {
  const celula = document.createElement('td');
  celula.dataset.label = 'Ações';
  const grupo = document.createElement('div');
  grupo.className = 'grupo-acoes';

  const botaoEditar = document.createElement('button');
  botaoEditar.type = 'button';
  botaoEditar.className = 'botao-acao';
  botaoEditar.textContent = 'Editar';
  botaoEditar.setAttribute('aria-label', `Editar ${pessoa.nome}`);
  botaoEditar.addEventListener('click', () => aoEditar(pessoa.id));

  const botaoRemover = document.createElement('button');
  botaoRemover.type = 'button';
  botaoRemover.className = 'botao-acao botao-acao--perigo';
  botaoRemover.textContent = 'Excluir';
  botaoRemover.setAttribute('aria-label', `Excluir ${pessoa.nome}`);
  botaoRemover.addEventListener('click', () => aoRemover(pessoa));

  grupo.append(botaoEditar, botaoRemover);
  celula.append(grupo);

  return celula;
}

/* ---------- Campo de busca ---------- */

/** Chama `handler(texto)` a cada tecla digitada na busca. */
export function aoDigitarBusca(handler) {
  const campo = elemento('#campo-busca');
  const botaoLimpar = elemento('#botao-limpar-busca');

  campo.addEventListener('input', () => {
    botaoLimpar.hidden = campo.value === '';
    handler(campo.value);
  });

  botaoLimpar.addEventListener('click', () => {
    campo.value = '';
    botaoLimpar.hidden = true;
    handler('');
    campo.focus();
  });
}

export function obterTextoBusca() {
  return elemento('#campo-busca').value;
}

/* ---------- Ordenação pelas colunas ---------- */

/** Chama `handler(campo)` quando o usuário clica no título de uma coluna. */
export function aoClicarOrdenar(handler) {
  document.querySelectorAll('.botao-ordenar').forEach((botao) => {
    botao.addEventListener('click', () => handler(botao.dataset.campo));
  });
}

/**
 * Mostra a setinha (▲ ou ▼) só na coluna que está ordenando
 * e avisa leitores de tela pelo atributo aria-sort.
 */
export function marcarOrdenacao(campo, crescente) {
  document.querySelectorAll('th[data-campo]').forEach((titulo) => {
    const seta = titulo.querySelector('.seta');

    if (titulo.dataset.campo === campo) {
      seta.textContent = crescente ? '▲' : '▼';
      titulo.setAttribute('aria-sort', crescente ? 'ascending' : 'descending');
    } else {
      seta.textContent = '';
      titulo.removeAttribute('aria-sort');
    }
  });
}

/* ---------- Últimos cadastrados ---------- */

/** Mostra os nomes das pessoas cadastradas por último (some se a lista estiver vazia). */
export function renderizarUltimos(pessoas) {
  const lista = elemento('#lista-ultimos');
  lista.replaceChildren();

  pessoas.forEach((pessoa, posicao) => {
    const item = document.createElement('li');
    item.className = 'ultimos-item';
    item.textContent = pessoa.nome;

    // A primeira da lista é a mais recente de todas.
    if (posicao === 0) {
      const selo = document.createElement('span');
      selo.className = 'selo-novo';
      selo.textContent = 'mais recente';
      item.append(selo);
    }

    lista.append(item);
  });

  elemento('#ultimos').hidden = pessoas.length === 0;
}
