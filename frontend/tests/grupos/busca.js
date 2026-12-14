import { filtrarPessoas, prepararTexto } from '../../public/js/busca.js';
import { afirmarIgual } from '../assertivas.js';

/**
 * Busca da tabela: filtra a lista já carregada, sem rede.
 */
export function testeBusca() {
  let casos = 0;

  const pessoas = [
    { id: 1, nome: 'José da Silva', cpf: '52998224725', rg: '1234', nome_genitora: 'Ana da Silva' },
    { id: 2, nome: 'Maria Souza', cpf: '11144477735', rg: '5678', nome_genitora: 'Joana Souza' },
    { id: 3, nome: 'Carlos Lima', cpf: '12345678909', rg: '9012', nome_genitora: 'Lúcia Lima' },
  ];

  function ids(lista) {
    return lista.map((pessoa) => pessoa.id);
  }

  afirmarIgual('jose', prepararTexto('  JOSÉ '), 'tira acento, espaços e maiúsculas');
  casos += 1;

  afirmarIgual([1, 2, 3], ids(filtrarPessoas(pessoas, '')), 'busca vazia devolve todos');
  casos += 1;
  afirmarIgual([1, 2, 3], ids(filtrarPessoas(pessoas, '   ')), 'só espaços conta como vazia');
  casos += 1;

  afirmarIgual([2], ids(filtrarPessoas(pessoas, 'maria')), 'acha pelo nome');
  casos += 1;
  afirmarIgual([1], ids(filtrarPessoas(pessoas, 'jose')), 'acha sem digitar o acento');
  casos += 1;
  afirmarIgual([3], ids(filtrarPessoas(pessoas, 'LUCIA')), 'acha pelo nome da mãe');
  casos += 1;
  afirmarIgual([1], ids(filtrarPessoas(pessoas, '529.982')), 'acha pelo CPF com máscara');
  casos += 1;
  afirmarIgual([2], ids(filtrarPessoas(pessoas, '111444')), 'acha pelo CPF sem máscara');
  casos += 1;
  afirmarIgual([], ids(filtrarPessoas(pessoas, 'Pedro')), 'nenhum resultado devolve lista vazia');
  casos += 1;

  return casos;
}
