/**
 * Ordenação da tabela e lista dos últimos cadastrados.
 *
 * Tudo é feito no navegador, em cima da lista que o GET /pessoas já trouxe.
 * As funções não mexem na lista original: fazem uma cópia ([...pessoas])
 * e ordenam a cópia.
 */

/**
 * Compara dois textos do jeito que uma pessoa espera:
 * - sem diferenciar maiúsculas e acentos ("Álvaro" fica junto de "alvaro");
 * - números em ordem de valor ("RG 9" vem antes de "RG 10").
 */
function compararTextos(a, b) {
  return String(a).localeCompare(String(b), 'pt-BR', { sensitivity: 'base', numeric: true });
}

/**
 * Devolve uma cópia da lista ordenada pelo campo escolhido.
 *
 * campo: 'nome', 'cpf', 'rg' ou 'nome_genitora'
 * crescente: true = A→Z, false = Z→A
 */
export function ordenarPessoas(pessoas, campo, crescente = true) {
  const copia = [...pessoas];

  copia.sort(function (pessoaA, pessoaB) {
    let resultado = compararTextos(pessoaA[campo], pessoaB[campo]);

    // Empate (ex.: dois "João Silva"): desempata pelo id para a ordem não "pular".
    if (resultado === 0) {
      resultado = pessoaA.id - pessoaB.id;
    }

    // Para Z→A basta inverter o sinal do resultado.
    return crescente ? resultado : -resultado;
  });

  return copia;
}

/**
 * Devolve as pessoas cadastradas mais recentemente.
 *
 * O id é gerado pelo banco (AUTOINCREMENT) e sempre cresce:
 * quem tem o maior id foi cadastrado por último.
 */
export function ultimosCadastrados(pessoas, quantidade = 3) {
  const copia = [...pessoas];

  // Maior id primeiro.
  copia.sort(function (pessoaA, pessoaB) {
    return pessoaB.id - pessoaA.id;
  });

  // slice(0, 3) pega só os 3 primeiros.
  return copia.slice(0, quantidade);
}
