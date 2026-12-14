import { somenteDigitos } from './cpf.js';

/**
 * Busca na lista de pessoas (feita no navegador, sem chamar a API).
 *
 * A lista inteira já foi carregada pelo GET /pessoas, então basta
 * percorrer o array e guardar só quem combina com o texto digitado.
 *
 * Procura em:
 * - nome e nome da mãe (sem diferenciar maiúsculas e acentos);
 * - CPF (com ou sem pontos e traço).
 */

/** Deixa o texto em minúsculas e sem acentos: "JOSÉ" vira "jose". */
export function prepararTexto(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

export function filtrarPessoas(pessoas, termo) {
  const textoBusca = prepararTexto(termo);

  // Busca vazia: devolve todo mundo.
  if (textoBusca === '') {
    return pessoas;
  }

  const digitosBusca = somenteDigitos(termo);
  const encontradas = [];

  for (const pessoa of pessoas) {
    const nome = prepararTexto(pessoa.nome);
    const mae = prepararTexto(pessoa.nome_genitora);

    const achouNoNome = nome.includes(textoBusca) || mae.includes(textoBusca);
    const achouNoCpf = digitosBusca !== '' && pessoa.cpf.includes(digitosBusca);

    if (achouNoNome || achouNoCpf) {
      encontradas.push(pessoa);
    }
  }

  return encontradas;
}
