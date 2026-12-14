import { ordenarPessoas, ultimosCadastrados } from '../../public/js/ordenacao.js';
import { afirmarIgual } from '../assertivas.js';

/**
 * Ordenação da tabela e últimos cadastrados: funções puras, sem DOM.
 */
export function testeOrdenacao() {
  let casos = 0;

  const pessoas = [
    { id: 1, nome: 'carlos Lima', cpf: '52998224725', rg: 'RG 10', nome_genitora: 'Zélia Lima' },
    { id: 4, nome: 'Álvaro Souza', cpf: '11144477735', rg: 'RG 9', nome_genitora: 'Ana Souza' },
    { id: 2, nome: 'Bruna Alves', cpf: '12345678909', rg: 'RG 2', nome_genitora: 'Maria Alves' },
    { id: 3, nome: 'Bruna Alves', cpf: '39053344705', rg: 'RG 1', nome_genitora: 'Beatriz Alves' },
  ];

  function ids(lista) {
    return lista.map((pessoa) => pessoa.id);
  }

  afirmarIgual([4, 2, 3, 1], ids(ordenarPessoas(pessoas, 'nome')), 'nome A→Z ignora acento e maiúscula, empate pelo id');
  casos += 1;
  afirmarIgual([1, 3, 2, 4], ids(ordenarPessoas(pessoas, 'nome', false)), 'nome Z→A é o inverso exato');
  casos += 1;
  afirmarIgual([4, 2, 3, 1], ids(ordenarPessoas(pessoas, 'cpf')), 'ordena pelo CPF');
  casos += 1;
  afirmarIgual([3, 2, 4, 1], ids(ordenarPessoas(pessoas, 'rg')), 'RG 9 vem antes de RG 10 (ordem numérica)');
  casos += 1;
  afirmarIgual([4, 3, 2, 1], ids(ordenarPessoas(pessoas, 'nome_genitora')), 'ordena pelo nome da mãe');
  casos += 1;
  afirmarIgual([1, 4, 2, 3], ids(pessoas), 'não altera a lista original');
  casos += 1;

  afirmarIgual([4, 3, 2], ids(ultimosCadastrados(pessoas)), 'últimos: os 3 maiores ids, do mais novo ao mais antigo');
  casos += 1;
  afirmarIgual([4], ids(ultimosCadastrados(pessoas, 1)), 'aceita outra quantidade');
  casos += 1;
  afirmarIgual([], ids(ultimosCadastrados([])), 'lista vazia devolve lista vazia');
  casos += 1;

  return casos;
}
